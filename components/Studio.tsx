"use client";
import { useState, useEffect, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Code2,
  Database,
  GraduationCap,
  Layers,
  LoaderCircle,
  LogOut,
  Map,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserRound,
  Globe2,
  Compass,
} from "lucide-react";
import type { Course, Summary } from "@/lib/study";
import Landscape from "./Landscape";
const starters = [
  ["python", "Python foundations", "Variables, decisions and loops", Code2],
  ["sql", "SQL essentials", "Queries, filters and groups", Database],
  ["web", "Web development", "HTML, layout and interaction", Globe2],
] as const;
async function api(action: string, data: object = {}) {
  const res = await fetch("/api/study", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-mentor": "1" },
    body: JSON.stringify({ action, ...data }),
  });
  const body = await res
    .json()
    .catch(() => ({ error: "Request failed. Please retry." }));
  if (!res.ok || body.error) throw Error(body.error || "Please retry.");
  return body;
}
const go = (url: string) => location.assign(url);
function Spinner() {
  return <LoaderCircle className="spin" size={18} />;
}
export default function Studio({ page, id }: { page: string; id?: string }) {
  const [archive, setArchive] = useState<{ id: number; title: string }[]>([]);
  const [email, setEmail] = useState(""),
    [ai, setAi] = useState(false),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [courses, setCourses] = useState<Summary[]>([]),
    [course, setCourse] = useState<Course>(),
    [search, setSearch] = useState("");
  const home = page === "home",
    auth = page === "signup" || page === "login",
    join = page === "signup";
  async function run(job: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please retry.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let live = true;
    async function init() {
      try {
        const session = await api("session");
        if (!live) return;
        setEmail(session.email || "");
        setAi(session.ai);
        if (!session.email && !home && !auth) {
          location.replace("/login");
          return;
        }
        if (session.email && auth) {
          location.replace("/roadmap");
          return;
        }
        if (session.email && !home) {
          if (id) setCourse(await api("get", { id }));
          else {
            const data = await api("list");
            setCourses(data.courses);
            setArchive(data.archive);
          }
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Please reload.");
      } finally {
        if (live) setReady(true);
      }
    }
    init();
    return () => {
      live = false;
    };
  }, [page, id, auth, home]);
  async function create(plan: object) {
    if (!email) {
      sessionStorage.setItem("mentor-plan", JSON.stringify(plan));
      go("/signup");
      return;
    }
    await run(async () => {
      const r = await api("create", plan);
      sessionStorage.removeItem("mentor-plan");
      go("/roadmap/" + r.id);
    });
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!auth) {
      create(data);
      return;
    }
    run(async () => {
      await api(page, data);
      const pending = sessionStorage.getItem("mentor-plan");
      if (pending) {
        sessionStorage.removeItem("mentor-plan");
        try {
          const plan = JSON.parse(pending);
          const r = await api("create", plan);
          go("/roadmap/" + r.id);
        } catch (e) {
          sessionStorage.setItem("mentor-plan", pending);
          go("/?retry=1");
        }
      } else go("/roadmap");
    });
  }
  const done = courses.reduce((n, c) => n + Object.keys(c.scores).length, 0);
  const total = courses.reduce((n, c) => n + c.total, 0);
  const [retry, setRetry] = useState(false);
  useEffect(() => {
    if (home && location.search === "?retry=1") setRetry(true);
  }, [home]);
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="logo" href="/">
            <span>
              <GraduationCap size={24} />
            </span>
            AI Mentor<strong>Pro</strong>
          </a>
          <nav>
            {[
              ["/", "Studio", Compass],
              ["/roadmap", "My roadmaps", Map],
              ["/profile", "Progress", ChartNoAxesColumn],
            ].map(([href, name, Icon]: any) => (
              <a
                key={href}
                className={
                  (home ? href === "/" : href === "/" + page) ? "active" : ""
                }
                href={href}
              >
                <Icon size={17} />
                {name}
              </a>
            ))}
          </nav>
          {email ? (
            <div className="account">
              <a className="avatar" href="/profile" title={email}>
                {email[0].toUpperCase()}
              </a>
              <button
                title="Sign out"
                aria-label="Sign out"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await api("logout");
                    sessionStorage.removeItem("mentor-plan");
                    go("/");
                  })
                }
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <a className="sign" href={page === "login" ? "/signup" : "/login"}>
              <UserRound size={16} />
              {page === "login" ? "Sign up" : "Sign in"}
            </a>
          )}
        </div>
      </header>
      {error && (
        <div className="notice" role="alert">
          {error}
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}
      {busy && !auth && (
        <div className="notice loading" role="status">
          <Spinner /> Working on your request…
        </div>
      )}
      <main className="wrap">
        {home ? (
          <>
            <section className="hero">
              <Landscape />
              <div className="copy">
                <div className="eyebrow">
                  <Sparkles size={16} /> PERSONAL LEARNING STUDIO
                </div>
                <h1>
                  What will you
                  <br />
                  <em>learn today?</em>
                </h1>
                <p>
                  Build a roadmap, practice each step and track your progress.
                </p>
              </div>
            </section>
            <form
              className="card planner"
              onSubmit={ai ? submit : (e) => e.preventDefault()}
            >
              <div className="between">
                <h2>Build a roadmap</h2>
                <small className="mode">
                  {ready ? (ai ? "AI enabled" : "Starter mode") : "Connecting…"}
                </small>
              </div>
              {retry && (
                <p role="alert">
                  Your plan could not be created.{" "}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      const p = sessionStorage.getItem("mentor-plan");
                      if (p) create(JSON.parse(p));
                    }}
                  >
                    Retry saved request
                  </button>
                </p>
              )}
              <label className="topic">
                <Search />
                <input
                  aria-label="Topic"
                  name="topic"
                  required
                  minLength={2}
                  maxLength={160}
                  placeholder={
                    ai
                      ? "Try machine learning or calculus…"
                      : "Search starter courses below…"
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {ai && (
                  <button className="primary" disabled={!ready || busy}>
                    <Sparkles size={17} />
                    Create roadmap
                  </button>
                )}
              </label>
              {ai ? (
                <>
                  <div className="options">
                    <label>
                      <Layers />
                      Level
                      <select name="level">
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                      </select>
                    </label>
                    <label>
                      <Clock3 />
                      Duration
                      <select name="duration" defaultValue="2 weeks">
                        {[1, 2, 4, 8].map((n) => (
                          <option key={n}>
                            {n} week{n > 1 ? "s" : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <details>
                    <summary>
                      Personalize your plan <ChevronDown />
                    </summary>
                    <label>
                      Learning goals and prior experience
                      <textarea name="goal" maxLength={500} />
                    </label>
                    <label>
                      Reference material or constraints
                      <textarea name="resources" maxLength={500} />
                    </label>
                  </details>
                  <small>
                    Custom requests go to OpenAI. Leave out personal
                    information.
                  </small>
                </>
              ) : (
                <p className="hint">
                  Choose a ready-made course to start. Custom AI plans require a
                  server API key.
                </p>
              )}
            </form>
            <div className="between section">
              <h2>Starter courses</h2>
              <span className="sub">3 lessons each</span>
            </div>
            <div className="grid">
              {starters
                .filter(
                  ([key, title, desc]) =>
                    ai ||
                    [key, title, desc]
                      .join(" ")
                      .toLowerCase()
                      .includes(search.toLowerCase().trim()),
                )
                .map(([key, title, desc, Icon]) => (
                  <button
                    key={key}
                    className={"card starter " + key}
                    disabled={!ready || busy}
                    onClick={() => create({ sample: key })}
                  >
                    <span className="tile">
                      <Icon />
                    </span>
                    <ArrowUpRight className="corner" />
                    <b>{title}</b>
                    <span>{desc}</span>
                  </button>
                ))}
            </div>
            <div className="empty noresults">
              No starter course matches.{" "}
              <button onClick={() => setSearch("")}>Clear search</button>
            </div>
          </>
        ) : auth ? (
          <form className="card auth" onSubmit={submit}>
            <span className="tile">
              <GraduationCap />
            </span>
            <h2>{join ? "Create your account" : "Welcome back"}</h2>
            <p>Save your roadmaps and quiz scores.</p>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={join ? "new-password" : "current-password"}
                minLength={join ? 8 : 1}
                required
                placeholder={join ? "At least 8 characters" : ""}
              />
            </label>
            <button className="primary" disabled={busy || !ready}>
              {busy ? <Spinner /> : join ? "Create account" : "Sign in"}
              <ArrowRight />
            </button>
            <a href={join ? "/login" : "/signup"}>
              {join
                ? "Already registered? Sign in"
                : "New here? Create an account"}
            </a>
          </form>
        ) : !ready ? (
          <div className="empty">
            <Spinner /> Loading your workspace…
          </div>
        ) : id ? (
          course ? (
            <Study
              course={course}
              busy={busy}
              grade={(lesson, answers, finish) =>
                run(async () => {
                  const r = await api("grade", { id, lesson, answers });
                  setCourse({
                    ...course,
                    scores: { ...course.scores, [lesson]: r.best },
                  });
                  finish(r.score);
                })
              }
            />
          ) : (
            <a href="/roadmap">Back to roadmaps</a>
          )
        ) : (
          <>
            <div className="between section">
              <h2>{page === "profile" ? "Your progress" : "My roadmaps"}</h2>
              <a className="primary" href="/">
                <Plus />
                New roadmap
              </a>
            </div>
            {page === "profile" && (
              <>
                <p>{email}</p>
                <div className="grid stats">
                  {[
                    ["Roadmaps", courses.length],
                    ["Quizzes taken", done + " / " + total],
                    [
                      "Average best score",
                      done
                        ? Math.round(
                            courses
                              .flatMap((c) => Object.values(c.scores))
                              .reduce((s, x) => s + x, 0) / done,
                          ) + "%"
                        : "—",
                    ],
                  ].map(([label, n]) => (
                    <div key={label} className="card">
                      {label}
                      <h2>{n}</h2>
                    </div>
                  ))}
                </div>
              </>
            )}
            {archive.length > 0 && (
              <section className="card">
                <h3>Earlier roadmaps</h3>
                <p>Download the original lesson text for your records.</p>
                {archive.map((item) => (
                  <button
                    key={item.id}
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const data = await api("archive", { id: item.id });
                        const text = data.rows
                          .map((r: Record<string, string>) =>
                            [r.key, r.value, r.titles, r.content]
                              .filter(Boolean)
                              .join("\n\n"),
                          )
                          .join("\n\n");
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(
                          new Blob([text], { type: "text/plain" }),
                        );
                        a.download = "roadmap-" + item.id + ".txt";
                        a.click();
                        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
                      })
                    }
                  >
                    {item.title} ↓
                  </button>
                ))}
              </section>
            )}
            {!courses.length && !archive.length && (
              <div className="empty card">
                <BookOpen />
                <h2>Start your first course</h2>
                <a href="/">Explore the studio →</a>
              </div>
            )}
            {courses.map((c) => (
              <article className="card course" key={c.id}>
                <a href={"/roadmap/" + c.id}>
                  <small>
                    {c.source} · {c.level} · {c.duration}
                  </small>
                  <h3>{c.title}</h3>
                  <progress
                    value={Object.keys(c.scores).length}
                    max={c.total}
                  />{" "}
                  {Object.keys(c.scores).length}/{c.total} quizzes
                </a>
                <button
                  aria-label={"Delete " + c.title}
                  disabled={busy}
                  onClick={() => {
                    if (confirm("Delete this roadmap and its progress?"))
                      run(async () => {
                        await api("remove", { id: c.id });
                        setCourses(courses.filter((x) => x.id !== c.id));
                      });
                  }}
                >
                  <Trash2 size={19} />
                </button>
              </article>
            ))}
          </>
        )}
      </main>
      <footer className="wrap">
        Made by <b>Shanmukh Sharma</b>
      </footer>
    </>
  );
}
function Study({
  course,
  busy,
  grade,
}: {
  course: Course;
  busy: boolean;
  grade: (
    index: number,
    answers: number[],
    finish: (score: number) => void,
  ) => void;
}) {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      course.lessons.findIndex((_, i) => course.scores[i] === undefined),
    ),
  );
  const [tab, setTab] = useState("Lesson"),
    [answers, setAnswers] = useState<number[]>([]),
    [score, setScore] = useState<number | null>(null);
  const l = course.lessons[index];
  function select(i: number) {
    setIndex(i);
    setTab("Lesson");
    setScore(null);
    setAnswers([]);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <a className="back" href="/roadmap">
        <ChevronLeft /> My roadmaps
      </a>
      <h2>{course.title}</h2>
      <p>
        {course.level} · {course.duration} ·{" "}
        {course.source === "AI"
          ? "AI-generated material may contain mistakes."
          : "Starter course"}
      </p>
      <div className="study">
        <aside className="card">
          {course.lessons.map((u, i) => (
            <button
              disabled={busy}
              key={i}
              className={i === index ? "current" : ""}
              onClick={() => select(i)}
            >
              <span>{course.scores[i] !== undefined ? <Check /> : i + 1}</span>
              {u.title}
            </button>
          ))}
        </aside>
        <article className="card lesson" key={index}>
          <div className="tabs">
            {["Lesson", "Quiz", "Challenge", "Revision"].map((t) => (
              <button
                disabled={busy}
                className={tab === t ? "current" : ""}
                key={t}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Lesson" ? (
            <>
              <h2>{l.title}</h2>
              <p>{l.body}</p>
              <h3>Worked example</h3>
              <pre>{l.example}</pre>
              <blockquote>{l.takeaway}</blockquote>
              <a
                className="back"
                href={
                  "https://www.youtube.com/results?search_query=" +
                  encodeURIComponent(course.title + " " + l.title)
                }
                target="_blank"
                rel="noreferrer"
              >
                Find related videos <ArrowUpRight />
              </a>
              <button className="primary" onClick={() => setTab("Quiz")}>
                Take quiz <ArrowRight />
              </button>
            </>
          ) : tab === "Quiz" ? (
            <>
              {score !== null && (
                <h2 role="status">
                  Score {score}% · Best {course.scores[index]}%
                </h2>
              )}
              {l.questions.map((q, i) => (
                <fieldset disabled={busy || score !== null} key={i}>
                  <legend>
                    {i + 1}. {q.prompt}
                  </legend>
                  {q.choices.map((c, n) => (
                    <label
                      key={n}
                      className={
                        score !== null && n === q.answer ? "correct" : ""
                      }
                    >
                      <input
                        type="radio"
                        name={"q" + i}
                        checked={answers[i] === n}
                        onChange={() => {
                          const next = answers.slice();
                          next[i] = n;
                          setAnswers(next);
                        }}
                      />
                      {c}
                    </label>
                  ))}
                  {score !== null && (
                    <p>
                      Answer {q.choices[q.answer]} — {q.why}
                    </p>
                  )}
                </fieldset>
              ))}
              {score === null ? (
                <button
                  className="primary"
                  disabled={
                    busy || l.questions.some((_, i) => answers[i] === undefined)
                  }
                  onClick={() => grade(index, answers, setScore)}
                >
                  Check answers
                </button>
              ) : (
                <div className="between">
                  <button
                    onClick={() => {
                      setScore(null);
                      setAnswers([]);
                    }}
                  >
                    Try again
                  </button>
                  <button
                    className="primary"
                    onClick={() => setTab("Challenge")}
                  >
                    Practice challenge
                  </button>
                </div>
              )}
            </>
          ) : tab === "Challenge" ? (
            <>
              <h2>Apply what you learned</h2>
              <p>{l.challenge}</p>
              <details>
                <summary>Show hint</summary>
                <p>{l.hint}</p>
              </details>
              <details>
                <summary>Worked solution</summary>
                <pre>{l.solution}</pre>
              </details>
            </>
          ) : (
            <>
              <h2>Revision notes</h2>
              {course.lessons.map((unit, i) => (
                <div key={i}>
                  <h3>
                    {i + 1}. {unit.title}
                  </h3>
                  <p>{unit.takeaway}</p>
                </div>
              ))}
              <button onClick={() => window.print()}>Print or save PDF</button>
            </>
          )}
          <div className="between pager">
            <button
              disabled={busy || index === 0}
              onClick={() => select(index - 1)}
            >
              Previous
            </button>
            {index < course.lessons.length - 1 ? (
              <button disabled={busy} onClick={() => select(index + 1)}>
                Next lesson <ChevronRight />
              </button>
            ) : (
              <a href="/profile">View progress →</a>
            )}
          </div>
        </article>
      </div>
    </>
  );
}
