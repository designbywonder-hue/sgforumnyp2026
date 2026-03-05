# SG Forum — Education Pathways Discussion

AI-powered education forum simulating 9 diverse Singapore personas discussing polytechnic and career pathway topics.

## Quick Deploy to Vercel

### 1. Upload to GitHub
- Go to [github.com/new](https://github.com/new)
- Create a new repository called `sg-forum`
- Upload all files from this folder

### 2. Deploy on Vercel
- Go to [vercel.com](https://vercel.com) and sign in with GitHub
- Click **"Add New Project"**
- Import your `sg-forum` repository
- Vercel auto-detects Next.js — click **Deploy**

### 3. Add your API Key
- In Vercel dashboard → your project → **Settings** → **Environment Variables**
- Add: `ANTHROPIC_API_KEY` = your key from [console.anthropic.com](https://console.anthropic.com)
- Click **Redeploy**

Your live URL will be: `https://sg-forum-xxx.vercel.app`

## Local Development

```bash
npm install
# Add your API key to .env.local
npm run dev
# Open http://localhost:3000
```

## Tech Stack
- Next.js 14 (App Router)
- TypeScript
- Anthropic Claude API (claude-sonnet-4-20250514)
- Tailwind CSS
