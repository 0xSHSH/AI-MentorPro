import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { generate } from "../lib/study.ts";
function client() {
  let cookie = "";
  return async (action, payload = {}, expected = 200) => {
    const response = await fetch("http://127.0.0.1:3187/api/study", {
      method: "POST",
      headers: { cookie, "content-type": "application/json", "x-mentor": "1" },
      body: JSON.stringify({ action, ...payload }),
    });
    const body = await response.json();
    assert.equal(response.status, expected, action + " " + (body.error || ""));
    if (action !== "logout" && response.headers.has("set-cookie")) {
      assert.match(response.headers.get("set-cookie"), /HttpOnly/i);
      cookie = response.headers.get("set-cookie").split(";")[0];
    }
    return body;
  };
}
test("private course lifecycle and best scores", async () => {
  const a = client(),
    b = client(),
    credentials = {
      email: randomUUID() + "@example.org",
      password: randomUUID(),
    };
  await a("list", {}, 401);
  const account = await a("signup", credentials, 200);
  assert.deepEqual(Object.keys(account), ["email"]);
  await b("signup", credentials, 409);
  await b("signup", { ...credentials, email: randomUUID() + "@example.org" });
  await a("create", { topic: "" }, 400);
  for (const sample of ["python", "sql", "web"]) {
    const { id } = await a("create", { sample }, 201);
    const course = await a("get", { id });
    assert.equal(course.lessons.length, 3);
    await b("get", { id }, 404);
    await b("grade", { id, lesson: 0, answers: [1, 2] }, 404);
    await b("remove", { id }, 404);
    await a("grade", { id, lesson: 0, answers: [] }, 400);
    for (const [lesson, unit] of course.lessons.entries()) {
      const answers = unit.questions.map((q) => q.answer);
      assert.deepEqual(await a("grade", { id, lesson, answers }), {
        score: 100,
        best: 100,
      });
      assert.deepEqual(
        await a("grade", {
          id,
          lesson,
          answers: answers.map((x) => (x + 1) % 4),
        }),
        { score: 0, best: 100 },
      );
    }
    await a("logout");
    await a("get", { id }, 401);
    await a("login", credentials);
    assert.equal((await a("list")).courses[0].scores[1], 100);
    await a("remove", { id });
    assert.equal((await a("list")).courses.length, 0);
  }
});
test("structured generation accepts complete responses and rejects invalid lessons", async (t) => {
  const q = {
    prompt: "Why?",
    choices: ["a", "b", "c", "d"],
    answer: 0,
    why: "Evidence",
  };
  const l = {
    title: "Chapter",
    body: "Explanation",
    example: "Example",
    takeaway: "Remember",
    questions: [q, q],
    challenge: "Task",
    hint: "Hint",
    solution: "Solution",
  };
  const data = { title: "Test", lessons: [l, l, l] };
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url, "https://api.openai.com/v1/chat/completions");
    assert.equal(JSON.parse(opts.body).response_format.type, "json_object");
    return Response.json({
      choices: [{ message: { content: JSON.stringify(data) } }],
    });
  });
  assert.deepEqual(await generate({ duration: "1 week" }), data);
  q.answer = 5;
  await assert.rejects(generate({ duration: "1 week" }));
});
