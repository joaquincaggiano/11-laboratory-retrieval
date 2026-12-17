# Resultados de la evaluación

Sesión de Langfuse: `eval-2026-12-17T20:42:46-e419`

## Resumen por modo

| Modo | Aciertos | % | Tokens (media) | Latencia (media) |
|---|---|---|---|---|
| dense | 5/10 | 50% | 599 | 1688 ms |
| rewrite | 9/10 | 90% | 1447 | 3742 ms |
| multiquery | 9/10 | 90% | 992 | 3743 ms |
| hybrid | 7/10 | 70% | 598 | 1230 ms |

## Detalle

| Id | Tipo | Pregunta | Modo | Top-3 | Acierta | Tokens | Latencia |
|---|---|---|---|---|---|---|---|
| q01 | vague | tarda mucho mi pedido | dense | doc-23, doc-21, doc-18 | ❌ | 576 | 2601 ms |
| q01 | vague | tarda mucho mi pedido | rewrite | doc-06, doc-21, doc-23 | ✅ | 1499 | 4483 ms |
| q01 | vague | tarda mucho mi pedido | multiquery | doc-21, doc-23, doc-06 | ✅ | 911 | 3649 ms |
| q01 | vague | tarda mucho mi pedido | hybrid | doc-23, doc-21, doc-06 | ✅ | 567 | 1338 ms |
| q02 | vague | me equivoqué de dirección | dense | doc-18, doc-20, doc-19 | ❌ | 721 | 2204 ms |
| q02 | vague | me equivoqué de dirección | rewrite | doc-23, doc-20, doc-18 | ✅ | 1651 | 4821 ms |
| q02 | vague | me equivoqué de dirección | multiquery | doc-18, doc-23, doc-20 | ✅ | 1065 | 4305 ms |
| q02 | vague | me equivoqué de dirección | hybrid | doc-18, doc-20, doc-19 | ❌ | 625 | 1275 ms |
| q03 | vague | me cobraron y todavía no mandan nada | dense | doc-21, doc-05, doc-10 | ❌ | 671 | 1828 ms |
| q03 | vague | me cobraron y todavía no mandan nada | rewrite | doc-21, doc-23, doc-20 | ✅ | 1644 | 5597 ms |
| q03 | vague | me cobraron y todavía no mandan nada | multiquery | doc-21, doc-05, doc-23 | ✅ | 1036 | 3905 ms |
| q03 | vague | me cobraron y todavía no mandan nada | hybrid | doc-21, doc-05, doc-10 | ❌ | 717 | 1874 ms |
| q04 | exact-code | ¿qué suministra Nutrilab Iberia? | dense | doc-03, doc-01, doc-04 | ❌ | 546 | 1438 ms |
| q04 | exact-code | ¿qué suministra Nutrilab Iberia? | rewrite | doc-01, doc-03, doc-02 | ✅ | 1496 | 3995 ms |
| q04 | exact-code | ¿qué suministra Nutrilab Iberia? | multiquery | doc-03, doc-01, doc-02 | ✅ | 973 | 3561 ms |
| q04 | exact-code | ¿qué suministra Nutrilab Iberia? | hybrid | doc-02, doc-03, doc-01 | ✅ | 578 | 915 ms |
| q05 | exact-code | ¿cuál tiene 142 unidades? | dense | doc-14, doc-28, doc-15 | ❌ | 478 | 1495 ms |
| q05 | exact-code | ¿cuál tiene 142 unidades? | rewrite | doc-26, doc-15, doc-14 | ❌ | 1300 | 4013 ms |
| q05 | exact-code | ¿cuál tiene 142 unidades? | multiquery | doc-14, doc-15, doc-28 | ❌ | 828 | 4258 ms |
| q05 | exact-code | ¿cuál tiene 142 unidades? | hybrid | doc-14, doc-12, doc-28 | ✅ | 428 | 808 ms |
| q06 | exact-code | precio y stock del SKU-WHY-ISO1F | dense | doc-13, doc-27, doc-12 | ✅ | 489 | 1247 ms |
| q06 | exact-code | precio y stock del SKU-WHY-ISO1F | rewrite | doc-13, doc-27, doc-12 | ✅ | 1182 | 2437 ms |
| q06 | exact-code | precio y stock del SKU-WHY-ISO1F | multiquery | doc-13, doc-27, doc-12 | ✅ | 875 | 2980 ms |
| q06 | exact-code | precio y stock del SKU-WHY-ISO1F | hybrid | doc-27, doc-13, doc-12 | ✅ | 480 | 908 ms |
| q07 | multi-doc | se rompió en el camino y encima es el que estaba en oferta de 24 euros, ¿me lo cambian? | dense | doc-23, doc-05, doc-10 | ✅ | 700 | 1636 ms |
| q07 | multi-doc | se rompió en el camino y encima es el que estaba en oferta de 24 euros, ¿me lo cambian? | rewrite | doc-23, doc-05, doc-10 | ✅ | 1582 | 3276 ms |
| q07 | multi-doc | se rompió en el camino y encima es el que estaba en oferta de 24 euros, ¿me lo cambian? | multiquery | doc-18, doc-20, doc-10 | ✅ | 1139 | 4268 ms |
| q07 | multi-doc | se rompió en el camino y encima es el que estaba en oferta de 24 euros, ¿me lo cambian? | hybrid | doc-23, doc-06, doc-05 | ❌ | 696 | 1621 ms |
| q08 | multi-doc | hice un pedido pequeño y el repartidor lo rompió, ¿pago algo? | dense | doc-18, doc-23, doc-10 | ✅ | 670 | 1701 ms |
| q08 | multi-doc | hice un pedido pequeño y el repartidor lo rompió, ¿pago algo? | rewrite | doc-18, doc-23, doc-10 | ✅ | 1500 | 3509 ms |
| q08 | multi-doc | hice un pedido pequeño y el repartidor lo rompió, ¿pago algo? | multiquery | doc-18, doc-20, doc-10 | ✅ | 1131 | 3734 ms |
| q08 | multi-doc | hice un pedido pequeño y el repartidor lo rompió, ¿pago algo? | hybrid | doc-23, doc-05, doc-18 | ✅ | 718 | 1597 ms |
| q09 | well-formed | ¿Cuál es la dosis diaria recomendada de la creatina Kreator Mono 500? | dense | doc-08, doc-14, doc-15 | ✅ | 537 | 1319 ms |
| q09 | well-formed | ¿Cuál es la dosis diaria recomendada de la creatina Kreator Mono 500? | rewrite | doc-08, doc-14, doc-15 | ✅ | 1254 | 2553 ms |
| q09 | well-formed | ¿Cuál es la dosis diaria recomendada de la creatina Kreator Mono 500? | multiquery | doc-08, doc-14, doc-15 | ✅ | 978 | 3449 ms |
| q09 | well-formed | ¿Cuál es la dosis diaria recomendada de la creatina Kreator Mono 500? | hybrid | doc-08, doc-14, doc-02 | ✅ | 581 | 1019 ms |
| q10 | well-formed | ¿Cuántos puntos hacen falta para llegar al nivel Plata del Vitalcore Club y qué ventajas da? | dense | doc-07, doc-01, doc-24 | ✅ | 597 | 1415 ms |
| q10 | well-formed | ¿Cuántos puntos hacen falta para llegar al nivel Plata del Vitalcore Club y qué ventajas da? | rewrite | doc-07, doc-01, doc-24 | ✅ | 1362 | 2739 ms |
| q10 | well-formed | ¿Cuántos puntos hacen falta para llegar al nivel Plata del Vitalcore Club y qué ventajas da? | multiquery | doc-07, doc-01, doc-24 | ✅ | 986 | 3319 ms |
| q10 | well-formed | ¿Cuántos puntos hacen falta para llegar al nivel Plata del Vitalcore Club y qué ventajas da? | hybrid | doc-07, doc-01, doc-10 | ✅ | 585 | 941 ms |
