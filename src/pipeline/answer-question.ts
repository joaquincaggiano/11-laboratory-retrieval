import { llm } from "../llm/llm.js";
import { denseSearch } from "../search/dense.js";
import { expandQuery } from "../search/expand-query.js";
import { hybridSearch } from "../search/hybrid.js";
import { judgeRewrite } from "../search/judge-rewrite.js";
import { rewriteQuery } from "../search/rewrite-query.js";
import { rrf } from "../search/rrf.js";
import { Hit } from "../types/common.types.js";

export type Mode = "dense" | "rewrite" | "multiquery" | "hybrid";

const TOP_K = 3;
const K_PER_QUERY = 5;
const VARIANTS = 3;

async function retrieve(question: string, mode: Mode): Promise<Hit[]> {
  switch (mode) {
    case "dense":
      return denseSearch(question, TOP_K);

    case "rewrite": {
      const hits = await denseSearch(question, TOP_K);
      const verdict = await judgeRewrite(question, hits);
      if (!verdict.rewrite) return hits;
      return denseSearch(await rewriteQuery(question), TOP_K);
    }

    case "multiquery": {
      const variants = await expandQuery(question, VARIANTS);
      const queries = [question, ...variants];
      const lists = await Promise.all(
        queries.map((q) => denseSearch(q, K_PER_QUERY)),
      );
      return rrf(lists);
    }

    case "hybrid":
      return hybridSearch(question, TOP_K);
  }
}

function formatContext(hits: Hit[]): string {
  return hits.map((h, i) => `[${i + 1}] ${h.title}\n${h.text}`).join("\n\n");
}

async function generate(question: string, hits: Hit[]): Promise<string> {
  const system = [
    "You answer customer questions for an online sports nutrition store.",
    "Use ONLY the context provided. Do not use outside knowledge.",
    "If the context does not contain the answer, say you do not have that information.",
    "Answer in the customer's language, concisely.",
  ].join(" ");
  const user = `Context:\n${formatContext(hits)}\n\nQuestion: ${question}`;
  const { text } = await llm(system, user);
  return text.trim();
}

export async function answerQuestion(
  question: string,
  mode: Mode,
): Promise<{ answer: string; hits: Hit[] }> {
  const hits = (await retrieve(question, mode)).slice(0, TOP_K);
  const answer = await generate(question, hits);
  return { answer, hits };
}
