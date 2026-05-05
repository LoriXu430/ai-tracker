# Tracker

## Local

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Deploy (Vercel)

1. Push this repo to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Set environment variables (Vercel Project → Settings → Environment Variables):

   - `PRODUCTHUNT_ACCESS_TOKEN` (optional, enables Product Hunt fetching)
   - `CRON_SECRET` (optional; protects manual refresh POST calls)
   
   **AI Insights configuration (Choose ONE):**
   - `OPENAI_API_KEY` (Default, uses `gpt-4o-mini`)
   - `OPENROUTER_API_KEY` (Free option! Defaults to `google/gemini-2.5-flash-free`)
   - `DEEPSEEK_API_KEY` (Extremely low cost, uses `deepseek-chat`)

4. Deploy.

### Scheduled refresh

This project uses Vercel Cron via `vercel.json` to call `GET /api/refresh` every hour (`0 * * * *`, UTC).

### Manual refresh

- `GET /api/refresh`: allowed for Vercel Cron requests.
- `POST /api/refresh`: if `CRON_SECRET` is set, requires `Authorization: Bearer <CRON_SECRET>`.
