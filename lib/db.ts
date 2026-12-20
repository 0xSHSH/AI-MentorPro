import { Pool } from "pg";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

type Param = number | string;
type Query = (sql: string, values?: Param[]) => Promise<Record<string, any>[]>;
async function connect(): Promise<Query> {
  const pg = !!process.env.DATABASE_URL;
  let query: Query;
  if (pg) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 4,
      connectionTimeoutMillis: 10000,
    });
    pool.on("error", () => console.error("PostgreSQL connection interrupted"));
    query = async (sql, values = []) => (await pool.query(sql, values)).rows;
  } else {
    if (process.env.VERCEL) throw Error("Configure DATABASE_URL");
    const dir = join(process.cwd(), ".mentor");
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const db = new DatabaseSync(join(dir, "study.sqlite"));
    db.exec(
      "PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;",
    );
    query = async (sql, values = []) => {
      const args: Param[] = [];
      const statement = db.prepare(
        sql.replace(/\$(\d+)/g, (_, n) => {
          args.push(values[Number(n) - 1]);
          return "?";
        }),
      );
      return statement.all(...args);
    };
  }
  // Keep the original PostgreSQL credentials table and leave old roadmap tables intact.
  const pk = pg ? "SERIAL PRIMARY KEY" : "INTEGER PRIMARY KEY";
  await query(
    'CREATE TABLE IF NOT EXISTS "User" (id ' +
      pk +
      ',email TEXT UNIQUE NOT NULL,password TEXT NOT NULL,"createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP NOT NULL)',
  );
  await query(
    'CREATE TABLE IF NOT EXISTS mentor_sessions (hash TEXT PRIMARY KEY, owner INTEGER REFERENCES "User"(id) ON DELETE CASCADE, expires BIGINT NOT NULL)',
  );
  await query(
    'CREATE TABLE IF NOT EXISTS mentor_courses (id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,course TEXT NOT NULL,created BIGINT NOT NULL)',
  );
  await query(
    "CREATE INDEX IF NOT EXISTS mentor_owner ON mentor_courses(owner,created)",
  );
  await query(
    "CREATE TABLE IF NOT EXISTS mentor_progress (course TEXT REFERENCES mentor_courses(id) ON DELETE CASCADE, lesson INTEGER,score INTEGER, PRIMARY KEY(course,lesson))",
  );
  await query(
    "CREATE TABLE IF NOT EXISTS mentor_limits (bucket TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires BIGINT NOT NULL)",
  );
  return query;
}
let connection: Promise<Query> | undefined;
export async function db(sql: string, params: Param[] = []) {
  connection ??= connect().catch((e) => {
    connection = undefined;
    throw e;
  });
  return (await connection)(sql, params);
}
