import { db } from "./db";

// Read the original Prisma tables only when present. No legacy rows are rewritten.
export async function archived(owner: number) {
  if (!process.env.DATABASE_URL) return [];
  const [schema] = await db(
    `SELECT to_regclass('"ChatGptResponse"') AS archive`,
  );
  if (!schema.archive) return [];
  return db(
    'SELECT id,title FROM "ChatGptResponse" WHERE "userId"=$1 ORDER BY id DESC',
    [owner],
  );
}
export async function previousLessons(owner: number, id: number) {
  if (!process.env.DATABASE_URL || !Number.isSafeInteger(id)) return [];
  return db(
    `SELECT j.key, j.value, s.titles, c.content
 FROM "ChatGptResponse" r
 JOIN "JsonContent" j ON j."responseId"=r.id
 LEFT JOIN "Subtopics" s ON s."JsonId"=j.id
 LEFT JOIN "Content" c ON c."SubtopicId"=s.id
 WHERE r."userId"=$1 AND r.id=$2 ORDER BY j.id,s.id,c.id`,
    [owner, id],
  );
}
