# MedGo — Deployment Guide

## 1. Vercel Frontend Deployment

MedGo is pre-configured for instant zero-configuration deployment on Vercel:

1. Push your repository to GitHub.
2. In Vercel, click **Add New Project** and select your repository.
3. Build Settings:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
4. Environment Variables:
   - Copy all variables from `.env.example` into Vercel's Environment Variables settings.
5. SPA Rewrites (`vercel.json`):
   Ensure `vercel.json` contains:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```

## 2. Supabase Backend Deployment

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** in the Supabase Dashboard.
3. Paste and run `supabase/migrations/20250101000000_medgo_initial_schema.sql`.
4. Copy your Supabase Project URL and Anon Public Key into your `.env` or Vercel Environment Variables.
