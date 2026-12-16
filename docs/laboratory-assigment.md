# Laboratorio: Retrieval

## Enunciado

**Objetivo:** medir cómo falla la búsqueda de un RAG y mejorarla con reescritura de preguntas, multi-query y búsqueda híbrida, comparando las versiones con datos.

Programa en Python o TypeScript, a mano o con ayuda de una IA: lo importante es que entiendas el concepto y cómo funciona. Las funciones van en inglés (`hybrid_search` en Python, `hybridSearch` en TypeScript).

---

## Actividades a realizar

### 1. Preparación

1. Crear una carpeta `laboratorio-retrieval`. Puedes partir del código del laboratorio RAG sobre pgvector: necesitas el Postgres con pgvector, el script `indexar` y la función `search`.
2. Instalar lo mismo que en ese laboratorio y, además, el SDK de Langfuse:
   - **Python:** `pip install langfuse`
   - **TypeScript:** `npm install langfuse`
3. Crear una cuenta gratuita en Langfuse Cloud (o levantarlo en local con Docker) y un proyecto. Copia las claves al `.env`:
   ```env
     OPENAI_API_KEY=<tu clave del curso>
     OPENAI_BASE_URL=https://ai.commitacademy.io/v1
     MODEL=fast
     MODEL_EMBEDDING=embed
     DATABASE_URL=postgresql://rag:rag@localhost:5433/rag
     LANGFUSE_PUBLIC_KEY=<pk-...>
     LANGFUSE_SECRET_KEY=<sk-...>
     LANGFUSE_HOST=https://cloud.langfuse.com
   ```

> **Nota:** si no puedes usar Langfuse, sirve un archivo `trazas.jsonl` con una línea por fase (las mismas fases y campos que se piden abajo).

### 2. El corpus

Inventa una tienda (de electrónica, de bicis, de material deportivo...) y escribe entre **20 y 30 documentos cortos** con `id`, `title`, `date` y `text`. Tiene que ser inventada, para que cualquier dato correcto venga de tus documentos. Entre ellos tiene que haber, a propósito:

- **Fichas de producto** con un código exacto (`SKU-LPT1401`, `BK-220`...) con precio y stock. Al menos dos productos deben parecerse mucho y solo distinguirse por el código.
- **Políticas** escritas con vocabulario formal (devoluciones, garantía, envíos, defectos de origen) sobre cosas que la gente pregunta de forma coloquial.
- **Un tema repartido en varios documentos**, por ejemplo un producto que llega roto: afecta a envíos, garantía y devoluciones.

Con un documento por chunk basta.

### 3. Las preguntas de prueba

Escribe un archivo `preguntas.json` con **10 preguntas**, cada una con el `id` del documento (o los documentos) que debería recuperar:

| Cantidad | Tipo | Ejemplo |
|:--------:|------|---------|
| 3 | Vagas o coloquiales | "lo del reembolso", "me llegó y no prende" |
| 3 | Con un código exacto | "precio y stock del SKU-LPT1401" |
| 2 | Respuesta repartida en varios documentos | — |
| 2 | Bien formuladas (deberían funcionar sin ayuda) | — |

### 4. Lo que tiene que hacer tu código

**El contrato:** todos los buscadores devuelven una lista de `{ id, title, text, score }` ordenada de mejor a peor. Así cualquier modo se puede cambiar por otro.

#### Búsqueda densa

`denseSearch(pregunta, k)`: la búsqueda en pgvector.

#### El juez

`judgeRewrite(question, hits)` recibe la pregunta y los resultados de la búsqueda densa y devuelve `{ rewrite: boolean, reason: string }`, con salida estructurada.

Solo si `rewrite` es `true` se llama a `rewriteQuery(question)` y se vuelve a buscar con la pregunta reescrita.

#### Multi-query

`expandQuery(question, n)` genera `n` variantes (3 está bien) desde ángulos distintos. Se busca con la original y con cada variante, y las listas se fusionan con RRF.

#### Búsqueda por palabras clave en Postgres

Añade a la tabla `chunks` una columna generada `tsv` (`tsvector`) con `to_tsvector('spanish', title || ' ' || text)` y un índice GIN sobre ella, en `schema.sql` y con `IF NOT EXISTS`.

Después, `keywordSearch(question, k)` busca con `tsv @@ query`, ordena por `ts_rank(tsv, query)` y devuelve el mismo contrato que la búsqueda densa.

Postgres se encarga de pasar a minúsculas, quitar signos y reducir cada palabra a su raíz ("devoluciones" y "devolución" cuentan como la misma). `ts_rank` no es exactamente BM25, pero es la misma idea: puntúa por las palabras que coinciden, no por el significado.

#### RRF a mano

`rrf(listas, k = 60)` recibe varias listas y devuelve una sola, sin duplicados, ordenada por:

```
Σ 1 / (60 + posición)
```

Las posiciones empiezan en 1.

#### Búsqueda híbrida

`hybridSearch(question, k)` fusiona con `rrf` la búsqueda densa y la de palabras clave.

#### El pipeline

`answerQuestion(question, mode)` con cuatro modos: `dense`, `rewrite`, `multiquery` y `hybrid`. Busca con el modo elegido, se queda con el **top-3** y genera la respuesta pidiendo al modelo que use solo ese contexto.

#### Trazas

Cada ejecución abre una traza con un `session_id` y registra una fase por paso, con su input, output, tokens y latencia:

- documentos indexados
- juez
- reescritura o variantes
- cada búsqueda
- fusión
- generación

#### La evaluación

Un script `evaluar` que pasa las 10 preguntas por los 4 modos y escribe una tabla con:

- pregunta
- modo
- ids del top-3
- si acierta (algún documento esperado en el top-3)
- tokens totales
- latencia

Al final, el porcentaje de aciertos, los tokens y la latencia media de cada modo.

### 💡 Tres pistas

1. Pasa `encoding_format: "float"` al pedir los embeddings. Con el formato por defecto, el servicio del curso devuelve vectores que no sirven.
2. Los scores de la búsqueda densa (coseno) y los de `ts_rank` no están en la misma escala: por eso se fusionan **por posición con RRF** y no sumando scores.
3. `plainto_tsquery` une las palabras con AND, así que una pregunta larga casi nunca encuentra nada. Para unirlas con OR:
   ```sql
     to_tsquery('spanish', replace(plainto_tsquery('spanish', $1)::text, '&', '|'))
   ```

### 5. El diagnóstico

Para cada pregunta que falle en modo `dense`, escribe en el README en qué **pilar** falla:

- si el dato existe en el índice,
- si la pregunta está bien formulada,
- si el chunk recuperado sirve,
- o si la respuesta es adecuada,

y qué modo lo arregla, si alguno lo arregla.

---

## 📦 Entregable

El estudiante deberá enviar un archivo `.zip` que contenga:

- 💻 El código fuente, el corpus, `preguntas.json`, `schema.sql`, `compose.yaml` y un `README` breve con cómo indexar, ejecutar el pipeline y la evaluación, más el diagnóstico.
- 📊 La tabla de resultados de la evaluación (`resultados.csv` o `resultados.md`).

## 🔒 Buenas prácticas

- No incluir el `.env` ni las carpetas de dependencias (`.venv`, `node_modules`) en el `.zip`.
- No mostrar las claves del curso ni las de Langfuse en las capturas.
- Indexar una sola vez. Cada ejecución de `evaluar` hace unas 40 respuestas más el juez y las variantes: prueba primero con 2 preguntas antes de lanzar las 10.
- Apagar el contenedor al terminar con `docker compose down`.
