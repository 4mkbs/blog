# Blog Client

Frontend app for the blog platform, built with React + Vite. The API is in
[blogapi](https://github.com/4mkbs/blogapi).

**[Step-by-step guide](https://github.com/4mkbs/blogapi/blob/dev/docs/GUIDE.md):** run, use, test and publish both parts.

## Overview

This client includes:

- Accounts: register, sign in, confirm the email address, reset the password, delete the account
- A text editor with drafts that save themselves and picture upload
- Post pages with a table of contents, series, reading time, likes, bookmarks and comments
- Author pages, follows, a personal feed and notifications
- Statistics for authors, and an admin panel for moderation, categories and members
- Category/tag/search filtering, RSS and dark colours
- Bangla and English interface: `t("বাংলা", "English")` in `src/utils/i18n.js`
- Cards of different sizes that fill the page without gaps (`src/utils/mosaic.js`)
- Contact form, with an inbox for admins
- Mobile and desktop interactive search suggestions
- Smooth route scroll reset and floating scroll-to-top button
- XSS-safe rendering with DOMPurify-based sanitization utilities

## Tech Stack

- React 19
- React Router
- Vite
- Tailwind CSS
- TipTap (text editor)
- Axios
- DOMPurify

## Prerequisites

- Node.js 22+
- Running backend API (default: http://localhost:5000)

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Start development server:

```bash
pnpm dev
```

App runs on http://localhost:5173

## Available Scripts

- pnpm dev: Start Vite dev server
- pnpm build: Build production bundle
- pnpm preview: Preview production build
- pnpm lint: Run ESLint

## Important Frontend Behavior

- The app always calls `/api` on its own address, so the sign-in cookie is first-party. Vite forwards it to `http://localhost:5000` in development, and `vercel.json` to the live API in production
- The access token stays in memory; reloading the page gets a new one through the cookie
- Search query is synced with URL query param `search`
- Content rendering uses sanitization helpers in `src/utils/sanitize.js`
- `PostDetailPage` sanitizes HTML content before rendering
- `vercel.json` sends `/post/...` through the API, which adds the title and picture for link previews. `pnpm preview` does the same
- `ScrollToTop` handles route change reset and user-triggered smooth top scroll

## Project Structure

```text
client/
  src/
    components/
    context/
    hooks/
    pages/
    services/
    utils/
  public/
  index.html
```

## Notes

- The API's `CLIENT_URL` must be the address of this app.
