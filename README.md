# AI MentorPro

**Made by Shanmukh Sharma**

[![Build and integration tests](https://github.com/0xSHSH/AI-MentorPro/actions/workflows/checks.yml/badge.svg)](https://github.com/0xSHSH/AI-MentorPro/actions/workflows/checks.yml)

AI MentorPro turns a learning goal into a sequence of lessons, worked examples and practice questions. Start with a built-in course or configure OpenAI for a personalized plan.

![AI MentorPro study studio with starter courses](docs/studio-1440.png)

## Run locally

Install **Node.js 24** and npm. The three starter courses work without an API key or a separate database server.

```bash
git clone https://github.com/0xSHSH/AI-MentorPro.git
cd AI-MentorPro
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Select **Python foundations**, create an account, and take the first quiz. Open **Progress** to see your best score. Use **My roadmaps** to pick up where you left off.

Local data lives in `.mentor/study.sqlite` in the project directory. Keep that directory private. Switching to PostgreSQL changes the data source. It does not copy local accounts or scores.

## Learning tools

| Tool | What you can do |
| --- | --- |
| Studio | Search Python, SQL and web development starter courses. Each contains three lessons, six questions and three challenges. |
| Custom plans | Choose a topic, experience level and duration. Add goals, prior knowledge and reference notes. |
| Roadmaps | Resume at the first unattempted quiz, revisit any lesson or delete a saved plan. |
| Practice | Read worked examples, check answers, retry quizzes and compare your work with hints and solutions. |
| Revision | Review key takeaways across the course and print or save a PDF from your browser. |
| Progress | Track quizzes attempted and the average of your best scores. |

![Python lesson with a worked example and revision tabs](docs/lesson-1440.png)

[Mobile studio](docs/studio-390.png) · [Mobile lesson](docs/lesson-390.png)

## Enable custom courses

Copy `.env.example` to `.env.local`, uncomment the settings you need and restart the server. Keep secrets out of Git and browser-side variables.

| Server setting | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Enables custom plans. The server sends the submitted topic and study preferences to OpenAI. Provider charges may apply. |
| `OPENAI_MODEL` | Defaults to `gpt-4o-mini`. Use a Chat Completions model that supports JSON object mode. |
| `AI_DAILY_LIMIT` | Maximum custom generation attempts across this installation per UTC day. Defaults to 10. Failed requests count toward the limit. |
| `DATABASE_URL` | PostgreSQL connection string. Required on Vercel and for shared deployments. Use a pooled TLS connection. |
| `COOKIE_SECURE` | Set to `true` behind an HTTPS reverse proxy. Enabled automatically on Vercel. |

Choose 1, 2, 4 or 8 weeks for 3, 4, 5 or 6 lessons respectively. Check generated explanations against trusted sources. Avoid submitting private information. Video links open a YouTube search.

## Production

```bash
npm run build
npm start
```

For Vercel, import the repository as a Next.js project with Node.js 24. Set `DATABASE_URL` for production and use an isolated database for previews. Add the optional AI settings, allow up to 120 seconds for the study function, then deploy. Verify signup, a starter quiz and a custom plan before inviting learners.

The server initializes its tables on the first database request. The PostgreSQL role needs permission to create tables and indexes in the target schema. Use a dedicated database, HTTPS, backups, rate limits at the reverse proxy and an OpenAI spending limit. SQLite is intended for local single-instance use.

### Upgrading from the previous version

Back up the database first. The app uses the original PostgreSQL `User` table and bcrypt passwords. Existing users must sign in again. When the original Prisma tables are present, **My roadmaps** offers read-only downloads of earlier lesson text. Earlier quizzes and assessments stay in their original tables and do not count toward new scores. The previous API routes and nested lesson URLs have changed. The historical Prisma migration is for reference and compatibility testing. Do not replay it on an existing database.

Rotate any old Google or browser-exposed provider keys. Review access to previous signup logs and reset affected passwords before reusing old accounts. This version uses seven-day HTTP-only sessions. Accounts use email as an identifier and do not include email verification or password recovery.

## Verification

Run `npm run typecheck` and `npm run build`. For integration tests, start the production server on port 3187 with a **disposable** database. The tests create accounts.

```bash
npm start -- -H 127.0.0.1 -p 3187
```

In a second terminal run

```bash
npm test
python -m pip install playwright==1.55.0
python -m playwright install chromium
python tests/browser.py
```

The API suite checks account isolation, grading, best-score retention, session revocation and deletion. The model test uses a simulated response and makes no paid request. Browser tests cover desktop and mobile layouts. GitHub Actions runs these checks against PostgreSQL 17 with the historical schema.


---

If you found this repository useful, you can support [Shanmukh Sharma’s open-source work](https://buymeacoffee.com/shanmukhsharma).

[![Buy me a coffee](https://img.shields.io/badge/Buy_me_a_coffee-FFDD00?style=flat-square&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/shanmukhsharma)
