# Laboratorio 11 · Retrieval: medir cómo falla la búsqueda de un RAG y mejorarla

RAG sobre pgvector con cuatro modos de búsqueda (`dense`, `rewrite`, `multiquery`, `hybrid`), trazas en Langfuse y una evaluación que los compara con datos. Tienda inventada: **Vitalcore Nutrición Deportiva** (30 documentos).

## Estructura

| Ruta | Qué es |
|---|---|
| `compose.yaml` | Postgres 17 + pgvector (puerto 5433) |
| `schema.sql` | Tabla `chunks`: embedding + columna generada `tsv` e índice GIN |
| `src/data/corpus.ts` | El corpus (30 documentos: `id`, `title`, `date`, `text`) |
| `preguntas.json` | 10 preguntas de prueba con los ids esperados |
| `src/search/` | `dense`, `keyword`, `rrf`, `hybrid`, `judge-rewrite`, `rewrite-query`, `expand-query` |
| `src/pipeline/answer-question.ts` | `answerQuestion(question, mode)` |
| `src/tracing/tracer.ts` | Trazas en Langfuse (una fase por paso) |
| `src/scripts/` | `indexar`, `preguntar`, `evaluar` |
| `resultados.md` | Resultado de la evaluación |

## Cómo ejecutarlo

```bash
cp .env.example .env          # y rellena tus claves (OpenAI del curso y Langfuse)
npm install
docker compose up -d --wait   # Postgres con pgvector
npm run indexar               # una sola vez: crea el esquema y guarda los embeddings
```

**Preguntar** (modo por defecto: `hybrid`):

```bash
npm run preguntar -- "me equivoqué de dirección" rewrite
```

**Evaluar** (10 preguntas × 4 modos = 40 respuestas, más el juez y las variantes):

```bash
npm run evaluar -- --limit 2   # prueba barata: 2 preguntas, no escribe archivos
npm run evaluar                # completa: escribe resultados.md
```

Al terminar: `docker compose down`.

### Cómo funciona cada modo

- **dense**: búsqueda por similitud coseno en pgvector, top-3.
- **rewrite**: búsqueda densa → un juez (salida estructurada `{ rewrite, reason }`) decide si los resultados bastan → solo si no, se reescribe la pregunta y se vuelve a buscar.
- **multiquery**: se piden 3 variantes de la pregunta desde ángulos distintos, se busca con la original y cada variante y se fusionan las listas con RRF.
- **hybrid**: búsqueda densa + búsqueda por palabras clave de Postgres (`tsvector` + `ts_rank`, con las palabras unidas por OR), fusionadas con RRF.

RRF se calcula a mano en `src/search/rrf.ts`: `score = Σ 1 / (60 + posición)`, posiciones desde 1. Se fusiona por posición porque el coseno y `ts_rank` no están en la misma escala. En todos los modos, el contexto que recibe el modelo es el top-3.

### Trazas

Cada ejecución abre una traza con un `session_id` y registra una fase por paso (documentos indexados, juez, reescritura o variantes, cada búsqueda, fusión y generación) con input, output, tokens y latencia. La evaluación agrupa todas sus ejecuciones en una sola sesión.

> **Nota sobre Langfuse:** el enunciado indica `npm install langfuse`, pero ese SDK (v3) usa una API de ingesta que Langfuse Cloud apagó en noviembre de 2026 y rechaza las trazas con error 410. Se usa el SDK actual, basado en OpenTelemetry: `@langfuse/tracing`, `@langfuse/otel` y `@opentelemetry/sdk-trace-node`.

## Resultados

Sesión de evaluación completa en Langfuse y detalle por pregunta en [`resultados.md`](resultados.md).

| Modo | Aciertos | Tokens (media) | Latencia (media) |
|---|---|---|---|
| dense | 5/10 (50%) | 599 | 1688 ms |
| rewrite | 9/10 (90%) | 1447 | 3742 ms |
| multiquery | 9/10 (90%) | 992 | 3743 ms |
| hybrid | 7/10 (70%) | 598 | 1230 ms |

Acierto = algún documento esperado dentro del top-3.

**Lectura rápida**

- `rewrite` y `multiquery` arreglan lo que falla por mala formulación, pero cuestan más: `rewrite` gasta unas 2,4 veces los tokens de `dense` y el doble de tiempo.
- `hybrid` cuesta lo mismo que `dense` (no llama al modelo antes de generar) y es el más rápido. Arregla las búsquedas por nombres exactos y datos numéricos, que son justo donde `rewrite` y `multiquery` no pueden ayudar.
- `hybrid` **también puede empeorar** a `dense`: en q07 (`dense` acierta, `hybrid` no) la parte de palabras clave trae documentos que comparten palabras sueltas ("pedido", "euros") y RRF los sube por encima del correcto.

### Limitaciones (importante al interpretar la tabla)

- **Las preguntas se eligieron probando la recuperación**, buscando las que fallaran en `dense`. Hay una selección sesgada a propósito: la tabla muestra cómo se comporta cada modo ante preguntas difíciles, no su tasa de acierto general. Con las primeras 10 preguntas, más fáciles, los cuatro modos daban 10/10.
- **10 preguntas son pocas**: una pregunta mueve 10 puntos porcentuales.
- `rewrite` y `multiquery` usan un modelo que reformula distinto en cada ejecución, así que sus cifras pueden variar algo entre ejecuciones. `dense` e `hybrid` son deterministas.
- Con códigos SKU (`SKU-WHY-ISO1F`…), `dense` **no falla** en este corpus, ni siquiera con 12 fichas casi idénticas: el código está en el título y el modelo de embeddings lo recoge. Solo pone a veces al gemelo equivocado en primer lugar, y el criterio de acierto (top-3) lo da por bueno. Por eso las preguntas de "código exacto" que fallan en `dense` son de nombre propio (q04) o de dato numérico (q05), y solo q06 lleva un SKU.

## Diagnóstico: preguntas que fallan en `dense`

Los cuatro pilares: **(1)** el dato existe en el índice · **(2)** la pregunta está bien formulada · **(3)** el chunk recuperado sirve · **(4)** la respuesta es adecuada.

En las 5 preguntas, el pilar (1) se cumple: el documento esperado está indexado (30 filas) y otros modos lo recuperan. En todas, el modelo respondió "no tengo esa información" y no inventó nada, así que el pilar (4) es correcto *dado* el contexto que recibió. El fallo está en (2) o (3).

| Pregunta                                       | Esperado                   | Top-3 de `dense`       | Pilar que falla                                                                                                                                     | ¿Qué modo lo arregla?                                                                                             |
| ---------------------------------------------- | -------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **q01** "tarda mucho mi pedido"                | doc-06 (envíos)            | doc-23, doc-21, doc-18 | **(2) Pregunta**: no nombra el tema (envío, plazo de entrega); el embedding cae en pedidos, pagos y transporte                                      | `rewrite`, `multiquery` e `hybrid`                                                                                |
| **q02** "me equivoqué de dirección"            | doc-23 (modificar pedidos) | doc-18, doc-20, doc-19 | **(2) Pregunta**: vocabulario coloquial frente al formal del documento ("modificar su pedido")                                                      | `rewrite` y `multiquery`. `hybrid` **no**: la palabra "dirección" no está en doc-23, y `keyword` no devuelve nada |
| **q03** "me cobraron y todavía no mandan nada" | doc-06 y/o doc-23          | doc-21, doc-05, doc-10 | **(2) Pregunta**: mezcla dos temas (cobro y envío) en jerga                                                                                         | `rewrite` y `multiquery` (recuperan doc-23). `hybrid` no                                                          |
| **q04** "¿qué suministra Nutrilab Iberia?"     | doc-02 (catálogo)          | doc-03, doc-01, doc-04 | **(3) Chunk recuperado**: la pregunta está bien formulada, pero el embedding no pesa el nombre propio y trae las fichas de otro proveedor (Aldemar) | `hybrid` (doc-02 primero). `rewrite` y `multiquery` lo dejan en 3.ª posición                                      |
| **q05** "¿cuál tiene 142 unidades?"            | doc-12 (ficha ISO1K)       | doc-14, doc-28, doc-15 | **(2) Pregunta + (3) Chunk**: no dice de qué producto habla y el dato es un número, que el embedding no distingue                                   | **Solo** `hybrid` (`keyword` encuentra "142"). `rewrite` y `multiquery` no pueden adivinar el producto            |

**Patrón.** Los fallos de formulación (q01–q03) los arreglan `rewrite` y `multiquery`, porque inyectan el vocabulario formal que falta. Los fallos de coincidencia exacta (q04, q05) los arregla `hybrid`, porque la búsqueda por palabras clave sí ve el nombre propio y el número. Ningún modo gana siempre: q02 y q03 las resuelven los dos primeros y no `hybrid`, y q05 solo `hybrid`.
