import { archived, previousLessons } from "@/lib/archive";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { courseSchema, generate, requestSchema } from "@/lib/study";
import { catalog } from "@/lib/catalog";
export const runtime = "nodejs";
export const maxDuration = 120;
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
function reply(data: object, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
const fail = (error: string, status = 400) => reply({ error }, status);
async function allowed(key: string, max: number, window: number) {
  const now = Date.now(),
    bucket = hash(key + ":" + Math.floor(now / window));
  const [row] = await db(
    "INSERT INTO mentor_limits(bucket,hits,expires) VALUES($1,1,$2) ON CONFLICT(bucket) DO UPDATE SET hits=mentor_limits.hits+1 RETURNING hits",
    [bucket, now + window],
  );
  return row.hits <= max;
}
export async function POST(req: NextRequest) {
  if (
    req.headers.get("x-mentor") !== "1" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail("Use the study app.", 403);
  if (Number(req.headers.get("content-length")) > 16000)
    return fail("Request too large.", 413);
  const input = await req.json().catch(() => null);
  if (!input || typeof input.action !== "string")
    return fail("Invalid request.");
  const { action } = input;
  const cookie = req.cookies.get("mentor")?.value;
  const secure =
    !!process.env.VERCEL ||
    process.env.COOKIE_SECURE === "true" ||
    req.nextUrl.protocol === "https:";
  try {
    if (action === "logout") {
      if (cookie)
        await db("DELETE FROM mentor_sessions WHERE hash=$1", [hash(cookie)]);
      const res = reply({ ok: true });
      res.cookies.delete("mentor");
      return res;
    }
    if (action === "signup" || action === "login") {
      const parsed = z
        .object({
          email: z.string().trim().email().max(254),
          password: z.string().min(1).max(256),
        })
        .safeParse(input);
      if (!parsed.success) return fail("Enter a valid email and password.");
      const { email, password } = parsed.data;
      const ip = process.env.VERCEL
        ? req.headers.get("x-vercel-forwarded-for") || "unknown"
        : "local";
      if (
        !(await allowed("auth:" + ip, 50, 600000)) ||
        !(await allowed("email:" + email.toLowerCase(), 12, 600000))
      )
        return fail("Too many attempts. Try again in 10 minutes.", 429);
      let user;
      if (action === "signup") {
        if (password.length < 8 || Buffer.byteLength(password) > 72)
          return fail("Use at least 8 characters and at most 72 bytes.");
        const [existing] = await db(
          'SELECT id FROM "User" WHERE lower(email)=$1',
          [email.toLowerCase()],
        );
        if (existing)
          return fail("Email already registered. Sign in instead.", 409);
        [user] = await db(
          'INSERT INTO "User"(email,password,"updatedAt") VALUES($1,$2,CURRENT_TIMESTAMP) ON CONFLICT(email) DO NOTHING RETURNING id,email',
          [email.toLowerCase(), await bcrypt.hash(password, 12)],
        );
        if (!user) return fail("Email already registered.", 409);
      } else {
        [user] = await db(
          'SELECT id,email,password FROM "User" WHERE lower(email)=$1 ORDER BY (email=$2) DESC LIMIT 1',
          [email.toLowerCase(), email],
        );
        if (!user || !(await bcrypt.compare(password, user.password)))
          return fail("Email or password is incorrect.", 401);
      }
      const token = randomBytes(32).toString("hex");
      await db("DELETE FROM mentor_limits WHERE expires<$1", [Date.now()]);
      await db("DELETE FROM mentor_sessions WHERE expires<$1", [Date.now()]);
      await db(
        "INSERT INTO mentor_sessions(hash,owner,expires) VALUES($1,$2,$3)",
        [hash(token), user.id, Date.now() + 604800000],
      );
      const res = reply({ email: user.email });
      res.cookies.set("mentor", token, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        path: "/",
        maxAge: 604800,
      });
      return res;
    }
    const [user] = cookie
      ? await db(
          'SELECT u.id,u.email FROM mentor_sessions s JOIN "User" u ON u.id=s.owner WHERE s.hash=$1 AND s.expires>$2',
          [hash(cookie), Date.now()],
        )
      : [];
    if (action === "session")
      return reply({
        email: user?.email || null,
        ai: !!process.env.OPENAI_API_KEY,
      });
    if (!user) return fail("Sign in to continue.", 401);
    const owner = user.id;
    if (action === "create") {
      const sample = catalog.find((p) => p.id === input.sample);
      let value;
      if (sample)
        value = {
          ...courseSchema.parse(sample),
          source: "Starter",
          duration: "1 week",
          level: "Beginner",
        };
      else {
        const parsed = requestSchema.safeParse(input);
        if (!parsed.success)
          return fail("Check your topic, level and duration.");
        if (!process.env.OPENAI_API_KEY)
          return fail(
            "Custom generation needs an OpenAI key. Choose a starter course.",
            503,
          );
        const cap = Number(process.env.AI_DAILY_LIMIT || 10);
        if (
          !Number.isSafeInteger(cap) ||
          cap <= 0 ||
          !(await allowed("ai:global", cap, 86400000))
        )
          return fail("Daily AI budget reached. Try a starter course.", 429);
        try {
          value = {
            ...(await generate(parsed.data)),
            source: "AI",
            duration: parsed.data.duration,
            level: parsed.data.level,
          };
        } catch {
          return fail(
            "AI could not create a complete course. Check the provider configuration or try again.",
            502,
          );
        }
      }
      const id = randomUUID();
      await db(
        "INSERT INTO mentor_courses (id,owner,course,created) VALUES($1,$2,$3,$4)",
        [id, owner, JSON.stringify(value), Date.now()],
      );
      return reply({ id }, 201);
    }
    if (action === "archive") {
      const rows = await previousLessons(owner, input.id);
      return rows.length
        ? reply({ rows })
        : fail("No archived lessons found.", 404);
    }
    if (action === "list") {
      const rows = await db(
        "SELECT id,course FROM mentor_courses WHERE owner=$1 ORDER BY created DESC",
        [owner],
      );
      const scores = await db(
        "SELECT p.* FROM mentor_progress p JOIN mentor_courses c ON c.id=p.course WHERE c.owner=$1",
        [owner],
      );
      return reply({
        archive: await archived(owner),
        courses: rows.map((row) => {
          const { lessons, ...meta } = JSON.parse(row.course);
          return {
            ...meta,
            id: row.id,
            total: lessons.length,
            scores: Object.fromEntries(
              scores
                .filter((s) => s.course === row.id)
                .map((s) => [s.lesson, s.score]),
            ),
          };
        }),
      });
    }
    if (typeof input.id !== "string" || input.id.length > 64)
      return fail("Invalid roadmap.");
    const [row] = await db(
      "SELECT course FROM mentor_courses WHERE id=$1 AND owner=$2",
      [input.id, owner],
    );
    if (!row) return fail("Roadmap not found.", 404);
    if (action === "remove") {
      await db("DELETE FROM mentor_courses WHERE id=$1 AND owner=$2", [
        input.id,
        owner,
      ]);
      return reply({ ok: true });
    }
    const course = JSON.parse(row.course);
    if (action === "get") {
      const scores = await db(
        "SELECT lesson,score FROM mentor_progress WHERE course=$1",
        [input.id],
      );
      return reply({
        ...course,
        id: input.id,
        scores: Object.fromEntries(scores.map((s) => [s.lesson, s.score])),
      });
    }
    if (action === "grade") {
      const lesson = course.lessons[input.lesson];
      const answers = z
        .array(z.number().int().min(0).max(3))
        .safeParse(input.answers);
      if (
        !Number.isInteger(input.lesson) ||
        !lesson ||
        !answers.success ||
        answers.data.length !== lesson.questions.length
      )
        return fail("Answer all questions.");
      const score = Math.round(
        (100 *
          answers.data.filter((n, i) => n === lesson.questions[i].answer)
            .length) /
          answers.data.length,
      );
      const [saved] = await db(
        "INSERT INTO mentor_progress(course,lesson,score) VALUES($1,$2,$3) ON CONFLICT(course,lesson) DO UPDATE SET score=CASE WHEN excluded.score>mentor_progress.score THEN excluded.score ELSE mentor_progress.score END RETURNING score",
        [input.id, input.lesson, score],
      );
      return reply({ score, best: saved.score });
    }
    return fail("Unknown action.");
  } catch (e) {
    console.error(
      "Study storage error",
      e instanceof Error ? e.name : "Unknown",
    );
    return fail("Storage unavailable. Check your database configuration.", 503);
  }
}
