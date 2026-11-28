# KRAAI 🐦‍⬛

**Recruitment that works like a bank.** *Kraai* is Afrikaans for crow.

A bank verifies you in person, keeps your records and scores your history. KRAAI does the same for careers. A recruiter opens a candidate's account at the "branch" and checks every CV claim with the employer. KRAAI builds a credit-style score from past jobs, and every verified item is stamped on **Solana**, so any agency or employer can trust it.

KRAAI never handles money. Agencies and in-house recruiting teams rent the CRM.

Built for the **Dev3pack Global Hackathon** (Solana), 27–29 November 2026.

## The three systems

| System | Who | What |
|---|---|---|
| **CRM** `/crm` (desktop only) | Agency and in-house recruiters | Register candidates with ID and proof of residence. Approve phone and email. Validate CVs job by job, keep address records, score candidates, run role pipelines, place candidates. |
| **Candidate app** `/m` (mobile) | Candidates | No self sign-up: login works only after a recruiter approves you. Apply with your verified record, track every stage, keep references up to date, and take short courses for your career path. |
| **Public site** `/` and **record checker** `/verify` | Anyone | What KRAAI is, plus a page where anyone can check a candidate's record against Solana. |

### How it maps to a bank

| Bank | KRAAI |
|---|---|
| Branch consultant opens your account in person | Recruiter registers and approves the candidate in the CRM |
| Savings grow over time | The verified career record grows: jobs, references, courses, placements |
| Validates applications and documents | Validates CVs with each employer and school |
| Credit score | KRAAI score (300–850) from tenure, employer ratings, CV accuracy, references, courses and no-shows |
| Loans and products | Job matches and short courses for the chosen career path |
| Statement | The candidate's application history and verified record |

## Where Solana comes in

Each verified item, such as an account opening, a verified job, a confirmed qualification, a reference, a finished course or a placement, is a **record**:

1. KRAAI builds the record's payload: KRAAI ID, what was verified, which agency verified it, by whom, and when. It never includes the ID number, phone, email or address (POPIA).
2. It hashes the payload with sha256 (keys sorted, so the hash is stable).
3. It writes `KRAAI|v1|<kind>|<KRAAI ID>|sha256:<hash>` to Solana with the SPL Memo program, signed by the KRAAI signer.
4. The **record checker** (`/verify/<KRAAI ID>`) recomputes each hash from the stored data. It reads the memo back from Solana and shows whether they match, so a changed record shows up straight away.

That makes a candidate's record portable and tamper-evident across agencies, the way a credit history follows you between banks. Code: `lib/records.ts`, `lib/solana.ts`, `lib/hash.ts`.

If Solana can't be reached, records are kept as **Queued**. The CRM's **Stamp queued** button writes them later.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: add your QuickNode devnet URL
npm run dev                  # http://localhost:3000
```

- **CRM:** open `/crm` and click **Enter the demo branch**.
- **Candidate app:** open `/m` on a phone or a narrow window and sign in as Thandiwe with **082 418 0637**. There's no SMS gateway in the demo, so the login code is shown on screen.
- **Approve a new candidate:** in the CRM's Approvals queue, open Ayesha Patel, mark the email check done and approve. She can then sign in to the app with **073 123 0042**.
- **Reset the demo data:** delete the `.data/` folder.

### Solana setup

- `SOLANA_RPC_URL`: your QuickNode devnet endpoint (Dev3pack perk). Without it, KRAAI uses the public devnet RPC.
- On first run KRAAI creates a signer in `.data/signer.json` and asks devnet for an airdrop when its balance is low. If the airdrop is rate-limited, fund the signer address (shown on `/crm/records`) at [faucet.solana.com](https://faucet.solana.com).
- `KRAAI_SIGNER_SECRET_KEY` (JSON array) pins a signer for deployments.

### Tests

```bash
npm test        # score, hashing, memo format, SA ID and phone checks
npm run typecheck
```

## Stack

Next.js 15 (App Router, server actions), TypeScript, `@solana/web3.js`. Data lives in a JSON file (`.data/db.json`) for the demo. Supabase is the planned production store.

## Hackathon notes

- In production the CRM is staff-only. For judging it has a public demo login.
- The CRM is desktop-only by design. On small screens it shows a "desktop only" message.
- All people and records in the demo data are fictional.
