import pg from "pg";
import "dotenv/config";
import { embed } from "../embeddings/embeddings.js";
import { Hit } from "../types/common.types.js";

// allowExitOnIdle: que el script termine sin tener que cerrar la conexión a mano.
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  allowExitOnIdle: true,
});

/** Búsqueda densa en pgvector. score = similitud coseno. */
export async function denseSearch(question: string, k: number): Promise<Hit[]> {
  const [vector] = await embed([question]);
  // <=> es la distancia coseno de pgvector: 1 - distancia = similitud coseno.
  const { rows } = await pool.query(
    `SELECT id, title, text, 1 - (embedding <=> $1::vector) AS score
       FROM chunks
      ORDER BY embedding <=> $1::vector
      LIMIT $2`,
    [JSON.stringify(vector), k],
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    text: r.text,
    score: Number(r.score),
  }));
}
