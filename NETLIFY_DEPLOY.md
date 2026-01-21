# Netlify Deployment Guide

This project is configured to deploy to Netlify with serverless functions for the backend API.

## Prerequisites

1. Install Node.js (if not already installed)
2. Install Netlify CLI globally:
   ```bash
   npm install -g netlify-cli
   ```

## Local Development with Netlify

1. Install all dependencies:
   ```bash
   npm run install-all
   ```

2. Build the frontend:
   ```bash
   cd client && npm run build
   ```

3. Test locally with Netlify Dev:
   ```bash
   netlify dev
   ```
   This will start both the frontend and serverless functions locally.

## Deploying to Netlify

### Option 1: Using Netlify CLI

1. Login to Netlify:
   ```bash
   netlify login
   ```

2. Initialize your site (if not already done):
   ```bash
   netlify init
   ```

3. Deploy:
   ```bash
   netlify deploy --prod
   ```

### Option 2: Using Netlify Dashboard

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [Netlify Dashboard](https://app.netlify.com)
3. Click "New site from Git"
4. Connect your repository
5. Build settings:
   - **Build command**: `cd client && npm install && npm run build`
   - **Publish directory**: `client/dist`
6. Click "Deploy site"

## Important Notes

- The backend API is converted to Netlify Functions in `netlify/functions/api.js`
- Data files are stored in `server/data/` directory
- For production, consider using a database (MongoDB, PostgreSQL) instead of JSON files
- Netlify Functions have execution time limits (10 seconds on free tier, 26 seconds on paid)

## Environment Variables

If you need environment variables, add them in:
- Netlify Dashboard → Site settings → Environment variables
- Or use `netlify env:set KEY=value` command

## Troubleshooting

- If functions fail, check Netlify Function logs in the dashboard
- Ensure all dependencies are listed in `package.json`
- Check that the build command completes successfully
