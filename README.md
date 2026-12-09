# ApplyTrace — Know why you got ghosted.

Job-application forensics for early-career DevOps & MERN developers in India.
Paste any job description and get, in seconds: what the role really asks for,
an explainable fit score against your profile, the red flags, and a tailored
follow-up draft. Then track every application in a pipeline that tells you
when you have been ghosted — instead of leaving you to guess.

Built for the AWS Builder Center **“Amplify Your Ideas”** hackathon,
category **#workplace-efficiency**. Deployed on the Amplify free tier.

> The story behind it: 729 LinkedIn + 282 Naukri + 506 Indeed applications,
> most answered with silence — including duplicate applies to the same role,
> roles applied to despite asking for 4+ years of experience, and offers whose
> headline CTC hid 40% variable pay. ApplyTrace is the tool that hunt needed.

## What it does

- **JD Forensics** — paste a JD → parsed role, company, location, work mode,
  employment type, experience range, and pay normalised to ₹ LPA with a
  monthly in-hand estimate (handles `₹8 LPA`, `CTC 6–9 LPA`,
  `₹45,000/month`, `₹3,000/mo`, `$30/hr`). Explainable fit score with a
  weighted breakdown (skills 40%, experience 25%, location/mode 15%, salary
  10%, type/certs 10%) — never a black box. Red-flag detector: bonds,
  notice-period buyouts, vague/hidden pay, above-ceiling experience asks,
  off-list cities, part-time low pay, unpaid roles, work-from-office with no
  city. Verdict **Apply / Apply with caution / Skip** with reasons, a gap
  list, questions to ask the recruiter, and a tailored follow-up email draft
  (copy button — nothing is ever sent from the app).
- **Pipeline Kanban** — Applied → Screening → Interview → Offer / Rejected,
  with source badges (LinkedIn / Naukri / Indeed / Referral / Company site).
  Ghosting detector with stage SLAs (Applied 14d, Screening 7d, Interview 7d)
  flags “Likely ghosted” with a days-silent count. Dedupe engine warns before
  a duplicate apply — same `company + role` fingerprint across sources, plus
  near-duplicate detection for re-listed postings.
- **Offer Decoder** — paste CTC text → fixed / variable / gratuity / PF /
  bonus split, monthly in-hand estimate, and a side-by-side compare of two
  offers. Flags variable pay above 30% and low fixed-pay shares. ESOPs are
  noted, never counted as pay.
- **Analytics** — funnel, response rate by source and by stack, ghosting rate,
  applications by salary band. Everything is computed from your real pipeline;
  with no data the screens say so honestly instead of inventing charts.
- **Demo data** — 12 realistic sample JDs and 8 pipeline entries (4 of them
  already past their ghosting SLA) via **Load demo data** in the header.
  **Clear data** wipes it. All data lives in `localStorage` — no signup, no
  server, no tracking.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest — engine unit tests
npm run build    # tsc + vite build
```

Node 20+ required. No environment variables, no AWS account, no backend.

## Architecture

```
src/
  lib/            Pure, deterministic engine — zero network calls, unit-tested
    jd-parser.ts  Role/company/location/mode/type, experience ranges, red flags
    salary.ts     ₹ LPA / ₹/month / $/hr normalisation + in-hand estimate
    taxonomy.ts   DevOps + MERN skill taxonomy with synonyms (K8s→Kubernetes)
    fit-scorer.ts Explainable weighted fit score + verdict + gaps + questions
    dedupe.ts     Normalised company+role fingerprint + near-duplicate check
    ghosting.ts   Stage SLAs (Applied 14d, Screening/Interview 7d)
    offer.ts      CTC split, variable-pay flags, offer comparison
    draft.ts      Tailored follow-up email generator (template engine, no LLM)
    seed.ts       12 demo JDs + 8 demo pipeline entries
    storage.ts    localStorage persistence
  components/     JD Forensics, Pipeline Kanban, Offer Decoder, Analytics
```

Deliberate senior decisions:

- **The engine is pure functions.** The core value works even if every AWS
  service is down, and judges can verify it instantly with `npm test`.
- **localStorage first.** Judges need no signup, no AWS account, no seed login.
- **No LLM in v1.** Deterministic parsing keeps cost at $0 and removes a
  whole class of failure modes. The follow-up draft is a template engine.
- **In-hand figures are estimates**, labelled as such everywhere (new-regime
  tax slabs, PF ₹1,800/mo, professional tax ₹200/mo). `$`/`hr` roles convert
  at ₹88/$, 2,080 h/year, and the UI says so.
- **Amplify Gen3 backend (Auth + Postgres) is Phase 2** — only after AWS
  credentials exist. It never blocks v1.

## Cost to run

| Item | Cost |
| --- | --- |
| Amplify Hosting (free tier) | $0/month |
| Frontend (React + Vite, static) | $0 |
| Backend | none in v1 — $0 |
| Database / auth | none in v1 — localStorage |
| LLM / Bedrock | none in v1 — $0 |
| **Total at hackathon scale** | **$0/month** |

## Deploy on Amplify

Prerequisites: AWS CLI v2 + the Amplify skill (see Skill proof below), and
AWS credentials with Amplify permissions.

```bash
# 1. Create the app (from the repo root; uses amplify.jsonc)
aws amplifygen3 create --name applytrace

# 2. Deploy a preview URL and check it returns 200 for a logged-out visitor
aws amplifygen3 deploy

# 3. Production — only with the owner's explicit yes
aws amplifygen3 deploy --env production
```

The app must stay live during judging (winners announced week of Feb 22, 2027).

## Tests

```bash
npm test
```

50 cases covering salary formats (₹ LPA ranges, ₹/month, $/hr, undisclosed),
experience ranges (`1-2 yrs`, `2–4 years`, `Fresher`, `3+ years`),
skill synonyms, fit scoring and verdicts, dedupe variants, ghosting SLAs,
and offer splits. See `src/lib/*.test.ts`.

## Amplify skill proof

This project was built with the AWS Amplify skill from the AWS Agent Toolkit
(`aws/agent-toolkit-for-aws`, skill `aws-amplify`), following its Amplify
Gen3 patterns (`amplify.jsonc`, `amplifygen3 create` / `deploy`).

Install (either):

```bash
aws agent-toolkit add-skill --skill-name aws-amplify   # needs AWS CLI v2
npx skills add aws/agent-toolkit-for-aws --skill aws-amplify
```

Install record for this build (verified Dec 9, 2026):

- Source: `aws/agent-toolkit-for-aws` @ `c24053b`, skill `aws-amplify`
  (`skills/core-skills/aws-amplify/SKILL.md`, 123 lines)
- Installed at: `~/.claude/skills/aws-amplify/SKILL.md` (verified present)
- How it landed: the `npx skills add ...` install was killed twice by
  runtime restarts, and `aws agent-toolkit add-skill` refuses on this
  machine ("No supported AI coding agents found" — no Claude Code, Kiro or
  Cursor installed here). Installed instead from the official repo with
  `git clone --depth 1 https://github.com/aws/agent-toolkit-for-aws` plus a
  copy of the skill folder — same files, verified present.
- The app follows the skill's Gen 3 patterns (`amplify.jsonc`,
  `aws amplifygen3 create` / `deploy`); AWS CLI v2.43.5 is installed for the
  deploy step.

## Hackathon submission checklist

- [x] Web app built with the Amplify skill (this repo)
- [ ] Live public URL on Amplify free tier (needs the owner's AWS credentials — deploy commands are in "Deploy on Amplify" above)
- [x] GitHub repo public: `stymrj/applytrace` (created Dec 9, 2026; v1 pushed, commit `0772f6f1`)
- [ ] Demo video < 3 min
- [ ] Article 500+ words on Builder Center, tagged #workplace-efficiency
- [ ] Submitted by Jan 15, 2027 11:59 PM PST (Jan 16, 2027 1:29 PM IST)

## Status

v1 — Dec 9, 2026 (commit `0772f6f1`; tests 50/50, production build green).
Still open: live Amplify URL (needs the owner's AWS credentials), demo video
under 3 minutes, 500+ word article, final submit.
