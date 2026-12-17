import { Hit } from "../types/common.types.js";

export const RRF_K = 60;

/**
 * Reciprocal Rank Fusion: fusiona varias listas ordenadas en una sola, sin duplicados.
 * Usa solo la posición de cada documento en cada lista, nunca su score, así que se pueden
 * fusionar listas con escalas distintas (coseno y ts_rank).
 *
 * score(doc) = Σ sobre las listas de 1 / (k + posición), con la posición empezando en 1.
 * Devuelve Hit[] (el contrato) con score = el puntaje RRF, ordenada de mejor a peor.
 */
export function rrf(lists: Hit[][], k = RRF_K): Hit[] {
  const fused = new Map<string, Hit>();
  for (const list of lists) {
    list.forEach((hit, index) => {
      const position = index + 1;
      const entry = fused.get(hit.id) ?? { ...hit, score: 0 };
      entry.score += 1 / (k + position);
      fused.set(hit.id, entry);
    });
  }
  return [...fused.values()].sort((a, b) => b.score - a.score);
}
