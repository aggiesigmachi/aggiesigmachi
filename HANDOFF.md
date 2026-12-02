# Sigma Chi Eta Upsilon Website — Complete Handoff Guide

**Written by:** Thomas Pham
**Last updated:** May 18, 2026
**For:** Whoever inherits this website after I graduate

Hi. If you are reading this, you are now the person in charge of the Sigma Chi Eta Upsilon (Texas A&M) chapter website. Welcome.

This document assumes you have **no coding background**, have **never used GitHub or Vercel**, and have **never opened a terminal**. I am going to explain everything from scratch. Read it in order the first time. After that you can skip to whatever section you need.

The single most important sentence in this entire document is this:

> **Most changes to the website do NOT require writing any code. They happen through the Admin Panel at `https://aggiesigmachi.vercel.app/admin`.**

Bookmark that page. You will use it constantly.

---

## Table of Contents

1. [What This Website Actually Is](#1-what-this-website-actually-is)
2. [The Three Services That Keep the Site Running](#2-the-three-services-that-keep-the-site-running)
3. [How to View the Live Website](#3-how-to-view-the-live-website)
4. [How to Log Into the Admin Panel](#4-how-to-log-into-the-admin-panel)
5. [Editing the Site Through the Admin Panel (No Code Needed)](#5-editing-the-site-through-the-admin-panel-no-code-needed)
6. [What I Did With GitHub](#6-what-i-did-with-github)
7. [What I Did With Vercel](#7-what-i-did-with-vercel)
8. [What I Did With Supabase](#8-what-i-did-with-supabase)
9. [What I Did With Google Cloud (OAuth + Sheets)](#9-what-i-did-with-google-cloud-oauth--sheets)
10. [Getting the Code Onto Your Computer (First Time Setup)](#10-getting-the-code-onto-your-computer-first-time-setup)
11. [Running the Website on Your Own Computer](#11-running-the-website-on-your-own-computer)
12. [The Folder Layout, Explained in Plain English](#12-the-folder-layout-explained-in-plain-english)
13. [Editing the Code Itself](#13-editing-the-code-itself)
14. [Using Claude Code or Codex to Edit For You](#14-using-claude-code-or-codex-to-edit-for-you)
15. [Pushing Your Changes Live](#15-pushing-your-changes-live)
16. [Common Tasks — Step by Step](#16-common-tasks--step-by-step)
17. [Troubleshooting](#17-troubleshooting)
18. [Security Rules — Please Don't Skip This](#18-security-rules--please-dont-skip-this)
19. [Account Handoff Checklist](#19-account-handoff-checklist)
20. [Glossary](#20-glossary)

---

## 1. What This Website Actually Is

The website lives at **https://aggiesigmachi.vercel.app**. It has these public pages:

- **Home** (`/`) — Hero photo, "Explore" tiles, latest news, brother quotes.
- **History** (`/history`) — Story of Sigma Chi and the Eta Upsilon chapter.
- **Brothers** (`/brothers`) — The full chapter roster and the "mosaic" image grid.
- **Recruitment** (`/recruitment`) — Why Rush, the rush team, the rush schedule, and the **interest form** (PNM form) that PNMs fill out.
- **House Campaign** (`/house`) — Donation campaign info.
- **News** (`/news`) — Articles published by PR.
- **Contact** (`/contact`), **Privacy Policy** (`/privacy-policy`), **Terms** (`/terms`).

Behind the scenes there is an **Admin Panel** at `/admin`. That is where exec, rush chairs, and PR sign in to edit things.

The site was built with a tool called **Next.js** (a popular framework). You don't need to understand it. What matters is: there is **one folder of code** on your computer, and when you change that folder and push it to GitHub, Vercel automatically rebuilds the live site within a minute or two.

---

## 2. The Three Services That Keep the Site Running

Three companies host pieces of this site. If any one of them stops working, the site breaks. **Do not cancel any of these accounts without setting up replacements first.**

| Service | What it does | Cost | Where to log in |
|---|---|---|---|
| **GitHub** | Stores the website's source code. Every change is saved here forever. | Free | https://github.com/aggiesigmachi/aggiesigmachi |
| **Vercel** | Takes the code from GitHub and turns it into the live website. Handles the actual `aggiesigmachi.vercel.app` URL. | Free (hobby plan) | https://vercel.com |
| **Supabase** | The database. Stores PNM submissions, brother profiles, news articles, photos, who is allowed into the admin panel, etc. | Free (free tier) | https://supabase.com |

There are also two **optional** services:

| Service | What it does | Cost |
|---|---|---|
| **Google Cloud** | Powers "Sign in with Google" for the admin panel, and (optionally) mirrors PNM signups into a Google Sheet. | Free |
| **Resend** | Sends invite emails when you invite a new admin. | Free up to 100 emails/day |

**Mental model:** GitHub = the recipe book. Vercel = the chef that cooks the recipe and serves it. Supabase = the pantry the chef pulls fresh ingredients from. The Admin Panel is a remote control that lets you change what's in the pantry without rewriting the recipe.

---

## 3. How to View the Live Website

Just open https://aggiesigmachi.vercel.app in any browser. That's it.

If we ever buy a custom domain (like `aggiesigmachi.com`), it would be pointed at Vercel and would show the same site.

---

## 4. How to Log Into the Admin Panel

1. Go to **https://aggiesigmachi.vercel.app/login**.
2. Click **"Sign in with Google"**.
3. Use the Google account that was added to the admin list (this should be your chapter Google Workspace account, e.g. `aggiesigmachi...@gmail.com`).
4. After signing in, you'll be redirected to `/admin`.

**If it says "Unauthorized" after you sign in:** your email isn't on the admin list yet. Ask a current owner/admin to invite you through `/admin/access`.

There are five roles. Each one sees different parts of the panel:

| Role | Can see / edit |
|---|---|
| **owner** | Everything. Can invite/remove other admins. There should only be 1–2 owners ever. |
| **admin** | Everything except removing other owners. |
| **exec** | Everything content-related. Cannot manage admin access. |
| **rush_chair** | Only recruitment: PNM signups, rush events, rush team. |
| **pr** | Only news articles, content blocks, and media. |

When you first take over, make sure **your email is added to `ADMIN_OWNER_EMAILS`** in Vercel (see Section 7), then sign in. The system will auto-bootstrap you as an owner.

---

## 5. Editing the Site Through the Admin Panel (No Code Needed)

This is **the most important section**. 90% of changes to the site happen here. You should never have to touch code for normal updates.

The admin panel has these pages (left sidebar after you log in):

### `/admin` — Dashboard
- Quick stats: brother count, PNM signups, published articles, rush team size.
- Recruitment pipeline (who's "good," "going to bid," "bidded," etc.).
- Recent signups and upcoming events at a glance.

### `/admin/stats`
- Edit the numbers that appear on the site (active brothers, GPA, etc.).

### `/admin/content`
- This is the big one. Almost every word and image on the public site is stored here as a **content block**.
- Examples of blocks you can edit: home page hero headline, the "Why Rush" cards, the brothers hero photo, the timeline of chapter history, brother quotes, founders, etc.
- Each block has an ID (like `img_home_hero` or `recruitment_hero_headline`). You change the value, click save, and the live site updates within ~30 seconds.

### `/admin/media`
- Upload photos and videos. They go into the `site-media` storage bucket in Supabase.
- Once uploaded, you can pick them inside the content editor to set as a hero image, etc.
- There's also a circular crop tool for the favicon.

### `/admin/news`
- Create, edit, publish, or unpublish news articles.
- Each article has a title, slug (URL), excerpt, cover image, and a rich text body.
- Set `is_published = true` to make it appear on the public `/news` page.

### `/admin/brothers`
- Manage the chapter roster (members shown on `/brothers`).
- Add new brothers, update majors / hometowns / bios / photos, remove brothers who graduated.

### `/admin/recruitment`
- See every PNM (potential new member) who submitted the rush interest form.
- Categorize them: "Good," "Bad," "Going to Bid," "Bidded."
- Once a PNM is "Bidded," track their bid outcome: Accepted / Still Deciding / Denied.
- Add/edit/delete rush events shown on the public recruitment page.
- Clear test submissions or delete individual entries.

### `/admin/rush-team`
- Add/edit the rush chairs and team members shown on the public recruitment page.

### `/admin/access` (owner/admin only)
- Invite new admins by email.
- Change roles. Remove access.
- Each invite sends a Google sign-in link to the new admin via Resend.

**Rule of thumb:** if you find yourself thinking "I want to change a word, photo, name, number, event, or article on the site," go to `/admin` first. You almost certainly don't need code.

---

## 6. What I Did With GitHub

**What GitHub is:** A website that stores code. Think of it like Google Drive, but specifically for code, with full history of every change ever made.

**The repository:** https://github.com/aggiesigmachi/aggiesigmachi

**What I did, in order:**

1. Created a GitHub organization called **`aggiesigmachi`** so the code is owned by the chapter, not by my personal account. (This means future presidents can be added as owners.)
2. Created a repository inside that organization called **`aggiesigmachi`** (so the full path is `aggiesigmachi/aggiesigmachi`).
3. Pushed all the code into the `main` branch. `main` is the "official" copy of the website. Whatever is in `main` gets deployed by Vercel.
4. Connected the repo to Vercel (see next section) so every push to `main` automatically rebuilds the live site.
5. Set up `.gitignore` so secret files (like `.env.local`) never get uploaded to GitHub.

**What you need to do for handoff:**

1. Log into github.com with your account.
2. Have me (or whoever the current owner is) go to https://github.com/orgs/aggiesigmachi/people and add you as an **Owner** of the organization.
3. Once added, you'll have full control of the code.

**Two terms to know:**

- **Commit** = a single saved change (like one "save" with a description).
- **Push** = uploading your commits to GitHub.

You don't actually need to make commits or pushes yourself if you use Claude Code / Codex (see Section 14) — those tools handle it.

---

## 7. What I Did With Vercel

**What Vercel is:** A service that takes the code from GitHub and turns it into a live website. They handle all the server stuff so we don't have to.

**The project:** Visible at https://vercel.com after you log in.

**What I did, in order:**

1. Created a Vercel account using the chapter Google account.
2. Imported the GitHub repository `aggiesigmachi/aggiesigmachi`.
3. Vercel auto-detected this is a Next.js site and configured the build.
4. Set the production domain to **`aggiesigmachi.vercel.app`** (the free Vercel subdomain).
5. Added all the **environment variables** the site needs to run. These are secrets that the code reads at runtime. They include database keys and API keys.

The environment variables I set on Vercel are:

| Variable | What it is | Required? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | The URL of our Supabase project | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public-side Supabase key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase key (admin-level) | Yes |
| `NEXT_PUBLIC_SITE_URL` | `https://aggiesigmachi.vercel.app` | Yes |
| `ADMIN_OWNER_EMAILS` | Comma-separated emails that auto-bootstrap as owners | Yes |
| `TRUSTED_ORIGINS` | Extra trusted domains for form submission security | No |
| `RESEND_API_KEY` | For sending admin invite emails | Optional |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | For mirroring PNM signups to Google Sheets | Optional |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Same as above | Optional |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Same as above | Optional |

**How to find / edit these:**

1. Log into vercel.com.
2. Click the `aggiesigmachi` project.
3. Go to **Settings → Environment Variables**.
4. The variables are listed. You can edit them, but be very careful — typos will break the live site.
5. After changing any variable, you must click **Deployments → ⋯ on the latest deployment → Redeploy** for the change to take effect.

**Auto-deploy:** Any commit pushed to `main` on GitHub triggers a fresh build on Vercel. You'll see it in the **Deployments** tab. A green checkmark means it succeeded; a red X means it failed. Click into a failed deployment to see the error log.

**What you need to do for handoff:**

1. Have me add your email to the Vercel project as a team member (Settings → Members → Invite).
2. Add your own email to `ADMIN_OWNER_EMAILS` so you can log into the admin panel as an owner.

---

## 8. What I Did With Supabase

**What Supabase is:** Our database. Stores all the dynamic content: PNM submissions, brother roster, news articles, who's allowed in the admin panel, and all uploaded media files.

**The project:** Log into https://supabase.com using the chapter account.

**What I did, in order:**

1. Created a Supabase project for the chapter.
2. Created these database tables:
   - **`profiles`** — list of users allowed in the admin panel and their roles.
   - **`pnm_submissions`** — every PNM who filled out the rush interest form.
   - **`brothers`** — chapter roster shown on the Brothers page.
   - **`rush_events`** — the rush schedule.
   - **`rush_team`** — the rush chairs and team.
   - **`content_blocks`** — all the editable text/image blocks for the site.
   - **`news_articles`** — published news content.
   - **`admin_invites`** — pending invitations to new admins.
3. Created a storage bucket called **`site-media`** for uploaded images and videos.
4. Enabled **Google OAuth** in Supabase Auth (Authentication → Providers → Google) using credentials from Google Cloud (see Section 9).
5. Added `https://aggiesigmachi.vercel.app/auth/callback` to the list of allowed redirect URLs (Authentication → URL Configuration).
6. Turned on **Row Level Security (RLS)** on every table and ran the SQL policy files in `supabase/` to lock down what each role can and cannot do. Specifically:
   - `supabase/security-policies.sql` — main role-based access rules.
   - `supabase/fix-*-rls.sql` — patches for specific tables (rush events, content blocks, etc.).
   - `supabase/add-pnm-pipeline-columns.sql` — adds the columns that track bid status.
   - `supabase/add-pnm-hometown-city.sql` — adds the hometown city field.

**What you need to do for handoff:**

1. Get added to the Supabase project (Settings → Team → Invite).
2. From the project Settings → API page, take note of the **Project URL** and the two keys (`anon public` and `service_role`). These match the Vercel env vars from Section 7.
3. If you ever change the Supabase URL or keys, you must update Vercel's environment variables to match.

**If you need to add a new field to a table:** use the Table Editor in Supabase. If you need to write a SQL migration, save the file under `supabase/` and run it in the Supabase SQL Editor.

---

## 9. What I Did With Google Cloud (OAuth + Sheets)

This step is what makes "Sign in with Google" work for the admin panel.

**What I did:**

1. Created a Google Cloud project (under the chapter Google account).
2. Inside that project, set up an **OAuth 2.0 Client ID** (APIs & Services → Credentials → Create Credentials → OAuth client ID → Web application).
3. Added Supabase's callback URL as an authorized redirect URI. Supabase tells you exactly what URL to use in their Google provider setup page.
4. Copied the resulting **Client ID** and **Client Secret** into Supabase Auth → Providers → Google.
5. (Optional) Created a **service account** for writing PNM submissions into a backup Google Sheet. The service account's email and private key are stored as Vercel environment variables (`GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`), and the target spreadsheet ID is stored as `GOOGLE_SHEETS_SPREADSHEET_ID`.
6. Shared the target Google Sheet with the service account email (View / Edit access) so it can write rows.

**For handoff:** Have me transfer ownership of the Google Cloud project to a long-lived chapter email, or recreate the OAuth client under a new chapter project and update the Supabase configuration to use the new Client ID/Secret.

---

## 10. Getting the Code Onto Your Computer (First Time Setup)

You only need to do this if you want to actually **edit the code**. Most of the time, the admin panel is enough. But if you want to change a page layout, fix a bug, or add a new feature, you'll need to set up your computer.

**You'll install three things:**

### Step 1: Install Node.js
Node.js is the program that runs the website on your computer.
- Go to https://nodejs.org and download the **LTS** version (the big green button).
- Run the installer. Click "Next" through everything.

### Step 2: Install Git
Git is the tool that talks to GitHub.
- On macOS: open Terminal and run `xcode-select --install`. A popup will appear; click Install.
- On Windows: download from https://git-scm.com/download/win and run the installer.

### Step 3: Install VS Code
VS Code is the program you'll use to view and edit code files.
- Go to https://code.visualstudio.com and download for your operating system.
- Run the installer.

### Step 4: Download the code from GitHub
Open Terminal (macOS) or Command Prompt (Windows) and run, one line at a time:

```
cd ~/Desktop
git clone https://github.com/aggiesigmachi/aggiesigmachi.git
cd aggiesigmachi
npm install
```

What that does:
- `cd ~/Desktop` — go to your Desktop folder.
- `git clone ...` — download the code into a new folder called `aggiesigmachi` on your Desktop.
- `cd aggiesigmachi` — go into that folder.
- `npm install` — download all the helper packages the site needs. This takes ~2 minutes the first time. You'll see a lot of text scroll by. That's normal.

### Step 5: Create your `.env.local` file
This file holds the secret keys the site needs. **It is not in GitHub** for security reasons.

1. In VS Code, open the `aggiesigmachi` folder (File → Open Folder).
2. In the file list, you'll see `.env.example`. Right-click it → **Copy**, then right-click in empty space → **Paste**. Rename the copy to `.env.local`.
3. Open `.env.local` and fill in the same values that Vercel has (see Section 7). You can find them in Vercel's Settings → Environment Variables (click the eye icon to reveal each value).

**Do not commit `.env.local` to GitHub.** It's already in `.gitignore` so Git will ignore it, but never copy-paste these values into a regular file.

---

## 11. Running the Website on Your Own Computer

Once Section 10 is done, you can run the site locally to preview changes before pushing them live.

1. Open Terminal/Command Prompt.
2. `cd ~/Desktop/aggiesigmachi`
3. `npm run dev`
4. Wait until you see a message like `Local: http://localhost:3000`.
5. Open that URL in your browser. You now have a **private copy** of the website running on your computer. Nobody else can see it. Edit code in VS Code and the browser will refresh automatically.
6. When you're done, go back to Terminal and press `Ctrl+C` to stop the server.

This is called **the dev server**. It is the safest way to experiment. Nothing you do here affects the live site.

---

## 12. The Folder Layout, Explained in Plain English

When you open the project in VS Code, you'll see a lot of folders. Here's what matters:

```
aggiesigmachi/
├── src/                    ← All the website code lives here
│   ├── app/                ← Every page on the site (one folder = one URL)
│   │   ├── page.tsx        ← The home page (/)
│   │   ├── brothers/       ← The /brothers page
│   │   ├── recruitment/    ← The /recruitment page
│   │   ├── history/        ← The /history page
│   │   ├── house/          ← The /house page
│   │   ├── news/           ← The /news page and individual articles
│   │   ├── contact/        ← The /contact page
│   │   ├── admin/          ← The whole admin panel (all sub-pages)
│   │   ├── api/            ← Server endpoints (form submissions, etc.)
│   │   ├── auth/           ← Login / Google callback handling
│   │   ├── login/          ← The /login page
│   │   └── layout.tsx      ← Wraps every page (navbar, fonts, etc.)
│   ├── components/         ← Reusable building blocks
│   │   ├── Navbar.tsx      ← The top navigation
│   │   ├── Footer.tsx      ← The footer
│   │   ├── Hero.tsx        ← The big banner photos at the top of pages
│   │   ├── BrothersRoster.tsx
│   │   ├── PNMForm.tsx     ← The rush interest form
│   │   └── ...             ← All the other sections
│   ├── lib/                ← Helper code (database, security, etc.)
│   │   ├── supabase/       ← Database connection setup
│   │   └── security/       ← Login checks, rate limiting, sanitization
│   └── middleware.ts       ← Runs on every request (CSP, auth, etc.)
├── public/                 ← Static files (images, videos, icons)
│   ├── images/
│   └── videos/
├── supabase/               ← SQL files for database setup (already run)
├── design-system/          ← Color/typography reference (not used at runtime)
├── motion/                 ← Animation reference notes
├── .env.local              ← YOUR SECRETS (never commit)
├── .env.example            ← Template for .env.local
├── package.json            ← The list of installed packages
├── next.config.ts          ← Next.js configuration (security headers, etc.)
├── SECURITY_NOTES.md       ← Details on the security setup
└── HANDOFF.md              ← This file
```

**File extensions you'll see:**

- `.tsx` / `.ts` — TypeScript code (the main programming language used).
- `.css` — Styling rules.
- `.sql` — Database commands.
- `.md` — Markdown text documents (like this one).
- `.json` — Settings files.

---

## 13. Editing the Code Itself

Again: **try the admin panel first**. Only edit code when the admin panel can't do what you need.

### When you'd need to edit code
- Change the layout of a page (move sections around).
- Add a brand-new page (e.g. `/alumni`).
- Change the colors or fonts site-wide.
- Fix a bug.
- Add a new field that isn't yet in the admin panel.

### How to find the right file
1. Identify the **URL** of the page you want to change (e.g. `/recruitment`).
2. In VS Code, open `src/app/[that-url]/page.tsx`. For `/recruitment` → `src/app/recruitment/page.tsx`.
3. That file `imports` smaller pieces (called **components**) from `src/components/`. To change a specific section, find the matching component file. For example, the "Why Rush" section lives in `src/components/WhyRush.tsx`.

### How a page is built (the mental model)
A page file looks roughly like this:
```tsx
import Hero from '@/components/Hero'
import WhyRush from '@/components/WhyRush'

export default function Page() {
  return (
    <main>
      <Hero />
      <WhyRush />
    </main>
  )
}
```
You can read it like a recipe: this page shows a `Hero`, then `WhyRush`. To change a section's content, open its component file. To remove a section from a page, delete its line.

### Editing safely
- Make small changes. Save the file. Watch your local dev server refresh.
- If something looks broken, **undo (Ctrl+Z / Cmd+Z)** until it works again.
- When in doubt, **don't change indentation** or any line you don't understand.

---

## 14. Using Claude Code or Codex to Edit For You

This is the easiest way to make code changes if you don't want to learn programming. Claude Code is an AI that runs **on your computer**, inside the project folder. You talk to it in plain English, it edits the files, and it can push the changes to GitHub for you. Vercel sees the push and auto-deploys the live site. You never have to touch a code editor or memorize Git commands.

**The complete loop:** Talk → Claude edits files → Claude pushes to GitHub → Vercel deploys → live site updates in ~90 seconds.

### One-Time Setup (do this once per computer)

1. **Get the repo onto your computer.** If you haven't already, follow [Section 10](#10-getting-the-code-onto-your-computer-first-time-setup) to clone the repo and run `npm install`. You need this folder before Claude Code has anything to edit.
2. **Install Claude Code.** Visit https://docs.claude.com/claude-code and follow the install steps. On macOS it's typically one command in Terminal.
3. **Sign in to Claude.** In Terminal, run `claude` once and log in with your Anthropic account. A Claude Pro or Max plan is plenty.
4. **Install the GitHub CLI and sign in.** This is **critical** — without it, Claude can't push your changes and the auto-deploy won't trigger.
   - Install from https://cli.github.com (or `brew install gh` on macOS).
   - Run `gh auth login` once, pick **GitHub.com → HTTPS → Login with a web browser**, and approve in your browser.
   - This authenticates every `git push` from this computer for the rest of time.
5. **Confirm you have write access** to `github.com/aggiesigmachi/aggiesigmachi` (Owner of the org or Collaborator on the repo). Without write access, pushes are rejected no matter what.

That's the setup. You only do it once.

### The Daily Loop

Every time you want to change something on the site:

1. **Open Terminal and go to the project folder:**
   ```
   cd ~/Desktop/aggiesigmachi
   ```
2. **Start Claude Code:**
   ```
   claude
   ```
3. **Pull the latest first** (so you don't conflict with anyone else's recent changes):
   > "Pull the latest changes from main."

   Claude runs `git pull` for you.
4. **Tell it what to change**, in plain English. Examples:
   - "Change the home page hero headline from 'Brotherhood Begins Here' to 'A Brotherhood for Life.'"
   - "Add a new section on the recruitment page below 'Why Rush' called 'FAQ' with three placeholder questions."
   - "The footer copyright year still says 2025. Update it to use the current year automatically."
   - "Why is the Brothers page loading slowly?"

   Claude reads the codebase, figures out which files to edit, shows you the diff, and applies the changes.
5. **(Optional) Preview locally before pushing:**
   > "Start the dev server."

   Claude runs `npm run dev`. Open `http://localhost:3000` in your browser and check that it looks right. When you're done, say "stop the server."
6. **Push it live.** Say:
   > "Commit these changes with a clear message and push them to main."

   Claude runs `git add`, `git commit`, and `git push origin main` for you.
7. **Vercel takes over automatically.** Within ~90 seconds, `aggiesigmachi.vercel.app` is updated. You can watch the build at vercel.com → Deployments if you want, but you don't have to.

### What Makes This Work

Three things have to be true (they already are — I set them up):

1. **GitHub is connected to Vercel.** Every push to `main` triggers a fresh deployment. No manual "deploy" button.
2. **You're authenticated with GitHub on your computer** (the `gh auth login` step). Without this, `git push` is rejected.
3. **Your GitHub account has write access** to the repo.

### Helpful Things to Say to Claude Code

- **"What does this codebase do?"** — Good first message in a new session. It reads the README, package.json, and folder structure.
- **"Read HANDOFF.md first."** — Always a good opener so it has full context about this specific project.
- **"Show me the changes before applying them."** — Claude will preview diffs and wait for approval.
- **"What admin panel field controls X on the live site?"** — It can trace from a public component back to the `content_blocks` ID, so you can edit through the admin panel instead of changing code.
- **"Undo the last commit."** — If you pushed something bad, it'll help you revert.
- **"Why did the Vercel build fail?"** — Paste the error from Vercel's deployment log; Claude will diagnose it.

### Safety Tips

- **Read what it's about to do.** Claude shows the diff before saving. If something looks wrong, say "don't do that, try X instead."
- **Don't approve destructive commands blindly.** If it asks to run `git reset --hard`, `rm -rf`, or anything with `--force`, ask why first.
- **One change at a time** until you trust the workflow. Push, verify the live site looks right, then move on to the next change.
- **The Vercel rollback is your safety net.** If a deploy breaks the site, go to vercel.com → Deployments → click the last good one → **Promote to Production**. You're rolled back in 30 seconds with zero downtime. Then ask Claude to debug what went wrong.

### The Mental Model

Think of Claude Code as **a junior developer who already read your entire codebase, lives inside your project folder, and will type whatever you ask out loud.** You're the boss; it does the typing. Vercel is the publisher that posts the result the moment Claude pushes to GitHub.

That's the entire pipeline: **talk → Claude edits → Claude pushes → Vercel deploys → live site updates.** No code knowledge, no Git commands, no Vercel dashboard required for normal edits.

### Codex (OpenAI's Version)

Same idea, different company. Install from https://github.com/openai/codex or use it inside the ChatGPT coding workspace. Workflow is identical: navigate to the project folder, describe what you want, let it edit and push. The `gh auth login` step is just as critical here.

### Memory

Claude Code remembers context across sessions in a hidden folder on your computer (e.g. `~/.claude/projects/`). On a fresh computer it'll build up its own memory from scratch by reading files — that's fine. The HANDOFF.md you're reading right now is the single best file to point Claude at on day one.

---

## 15. Pushing Your Changes Live

Once a change works on your local dev server, here's how to publish it to the real site.

### The easy way (Claude Code does it for you)
Just say: "Commit these changes and push them to main." It will run the right commands.

### The manual way
In Terminal, from inside the project folder:

```
git status
git add .
git commit -m "Short description of what you changed"
git push origin main
```

What each line does:
- `git status` — shows what files you changed (just to double-check).
- `git add .` — stages all your changes for the next commit.
- `git commit -m "..."` — saves a snapshot with a message describing it.
- `git push origin main` — uploads the snapshot to GitHub.

Once you push, Vercel sees the new commit and starts a fresh deployment. You can watch progress at vercel.com → your project → Deployments. It usually takes 1–2 minutes.

**If the deployment fails:** click the failed deployment in Vercel, scroll to the bottom of the build log, copy the error, and paste it into Claude Code asking "what does this error mean and how do I fix it?"

---

## 16. Common Tasks — Step by Step

### "Update the number of active brothers"
1. Go to `/admin/stats`.
2. Edit the `chapter_stat_brothers` field.
3. Click Save.
4. The home page, recruitment page, and Why Rush section all update automatically.

### "Add a new brother to the roster"
1. Go to `/admin/brothers`.
2. Click **Add Brother**.
3. Fill in name, role, major, hometown, bio, photo.
4. Save.
5. The new brother appears immediately on `/brothers`.

### "Publish a news article"
1. Go to `/admin/news`.
2. Click **New Article**.
3. Title, slug (URL-friendly version of the title, e.g. `fall-rush-2026-recap`), excerpt, cover image, body text.
4. Toggle **Published** to ON.
5. Save. It now appears on `/news`.

### "Change the home page hero photo"
1. Go to `/admin/media`. Upload the new photo.
2. Copy the URL of the uploaded photo.
3. Go to `/admin/content`.
4. Find the block `img_home_hero` and paste the new URL.
5. Save.

### "Add a rush event"
1. Go to `/admin/recruitment` → Rush Events tab.
2. Click **New Event**.
3. Title, date/time, location, description.
4. Toggle Published. Save.

### "See who filled out the rush interest form"
1. Go to `/admin/recruitment`.
2. The PNM list is right there. Click a row to expand details. Use the category dropdown to mark them Good / Bad / Going to Bid / Bidded.

### "Invite a new exec member to the admin panel"
1. Make sure your role is `owner` or `admin`.
2. Go to `/admin/access`.
3. Click **Invite**, enter their email and role, save.
4. They'll get an email with a sign-in link. Once they sign in, they're in.

### "Remove someone who graduated from admin access"
1. `/admin/access` → find them → set role to `none` or delete.

### "Change a paragraph of text anywhere on the site"
1. Find the page on the live site that has the text.
2. In `/admin/content`, search for matching content block IDs (most have descriptive names like `recruitment_hero_headline`).
3. Edit, save, refresh the public page.

### "Take the whole site down temporarily"
- In Vercel: Settings → Deployment Protection → enable password protection, or unlink the GitHub repo. Don't delete the project unless you mean it.

---

## 17. Troubleshooting

### "I can't sign in. It says Unauthorized."
- Your email isn't on the admin list. Have an owner add you via `/admin/access`, or add yourself to `ADMIN_OWNER_EMAILS` in Vercel and redeploy.

### "The site is showing old content."
- Vercel caches things. Hard-refresh your browser (Ctrl+Shift+R / Cmd+Shift+R). If still old, check `/admin/content` to confirm the new value saved.

### "I pushed code and the site is broken."
- Go to Vercel → Deployments. The previous successful deployment is still listed. Click its `⋯` menu → **Promote to Production**. The site reverts instantly. Then debug at your leisure.

### "I lost my `.env.local` file."
- That's okay, it's not stored in GitHub on purpose. Copy `.env.example` to `.env.local` again and fill in values from Vercel's Environment Variables page.

### "Vercel build failed with an error."
- Open the failed deployment, scroll to the error in the build log, paste it into Claude Code or Google. Most errors are typos or missing env vars.

### "Forms aren't being submitted."
- Check that `NEXT_PUBLIC_SITE_URL` in Vercel matches the actual URL someone is using. If your custom domain is `aggiesigmachi.com` but `NEXT_PUBLIC_SITE_URL` is still `aggiesigmachi.vercel.app`, the origin check will reject the form.

### "I can't find a piece of content on the admin panel but I see it on the live site."
- That section might still be hardcoded. Open the matching component in `src/components/` and edit the default value there, then push.

---

## 18. Security Rules — Please Don't Skip This

Read `SECURITY_NOTES.md` in the project root for full details. Quick summary:

1. **Never commit `.env.local`** or any file with secret keys.
2. **Never share** the `SUPABASE_SERVICE_ROLE_KEY`. It's the master key to the database.
3. **`ADMIN_OWNER_EMAILS` is the bootstrap list.** Keep it to 1–2 trusted people max. Anyone on this list automatically becomes an owner the first time they sign in.
4. **If a secret was ever leaked** (committed to GitHub, posted in Slack, etc.) → rotate it immediately. Generate a new key in Supabase/Google, update Vercel, redeploy.
5. **OAuth callback URLs** in Supabase must match the live URL. If you ever change the domain, update both Supabase URL Configuration and `NEXT_PUBLIC_SITE_URL` in Vercel.
6. **Row Level Security is on every table** — don't disable it. If you add a new table, run a SQL policy for it.

---

## 19. Account Handoff Checklist

When I leave (or when you eventually leave), the next person needs to be added to all of these. Walk through this list:

- [ ] **GitHub** — Add as Owner of the `aggiesigmachi` organization.
- [ ] **Vercel** — Add as Member of the `aggiesigmachi` project. Add their email to `ADMIN_OWNER_EMAILS` and redeploy.
- [ ] **Supabase** — Add as Team Member of the Supabase project.
- [ ] **Google Cloud** — Transfer or grant editor access to the OAuth/Service Account project.
- [ ] **Google Sheet** (if used) — Share the PNM mirror sheet with them.
- [ ] **Resend** — Add as Team Member or transfer ownership.
- [ ] **Domain registrar** (if we buy a custom domain) — Transfer to chapter account.
- [ ] **Chapter Google Workspace** — Make sure they have access to the chapter Gmail used to log in everywhere.
- [ ] Walk them through this document, sign them into `/admin/access`, demonstrate one full edit (admin panel change → live site).
- [ ] Remove the outgoing person from all of the above once the new person is settled.

---

## 20. Glossary

- **Repo / Repository** — A folder of code tracked by Git. Lives on GitHub.
- **Commit** — A saved snapshot of a change. Has a short message describing it.
- **Push** — Sending your commits up to GitHub.
- **Pull** — Downloading the latest commits from GitHub.
- **Branch** — A parallel version of the code. `main` is the official branch.
- **Deploy / Deployment** — The act of turning the code into a live website. Vercel does this automatically.
- **Env / Environment variable** — A secret key stored outside the code (in Vercel or `.env.local`).
- **Next.js** — The framework this site is built with.
- **React** — The thing Next.js uses to render the pages.
- **Tailwind** — The styling system. Look for things like `className="text-crimson font-bold"` in code.
- **Supabase** — Our database / file storage / auth provider.
- **RLS (Row Level Security)** — Rules that say which users can read or write each row. Always on.
- **OAuth** — The "Sign in with Google" protocol.
- **PNM** — Potential New Member (someone interested in rushing).
- **Content block** — A piece of editable text/image stored in the `content_blocks` Supabase table.
- **Component** — A reusable chunk of UI. Lives in `src/components/`.
- **Dev server** — A local preview of the site running on your computer (`npm run dev`).
- **Build** — The process of turning code into a deployable site. Vercel does it automatically.

---

## Final Word

I built this site over Spring 2026 with the goal that **the chapter never has to pay anyone to maintain it**. Every service is free, every editable piece is in the admin panel, and AI tools like Claude Code make code edits possible without learning programming.

If something is genuinely broken or you're stuck, in order of escalation:
1. Re-read the relevant section of this document.
2. Ask Claude Code (it has full context of the codebase).
3. Ask the previous owner (me, or whoever passed this to you).
4. Worst case, hire a freelancer on Upwork/Fiverr — a Next.js developer can pick this up in an hour. Budget $50–$200 for most one-off fixes.

Don't be afraid to make changes. The worst-case scenario is "revert the deployment in Vercel" and you're back to where you started in 30 seconds.

Good luck. Take care of the brotherhood.

— Thomas Pham, Pro-Consul, Eta Upsilon, Fall '23
Questions? Reach out through the chapter Google account, and it can be passed along to me.
