# 🎬 MovieHub — Frontend

A modern, responsive Movie & Series Rating and Streaming Portal built with Next.js 16, React 19, Tailwind CSS v4, and shadcn/ui.

## 🔗 Live Demo

- **Frontend App:** [Deployed on Vercel](https://movie-series-portal-frontend.vercel.app)
- **Backend API:** [Deployed on Vercel](https://movie-series-portal-backend.vercel.app)

---

## 🛠️ Tech Stack

| Layer          | Technology                            |
| -------------- | ------------------------------------- |
| Framework      | Next.js 16.x (App Router, Turbopack) |
| UI Library     | React 19.x                            |
| Styling        | Tailwind CSS v4 + tw-animate-css      |
| Components     | shadcn/ui + Lucide Icons              |
| State/Fetch    | TanStack React Query v5               |
| Tables         | TanStack React Table v8               |
| Forms          | React Hook Form + Zod v4 validation   |
| Auth           | Better Auth (React client)            |
| Payments       | Stripe.js                              |
| HTTP Client    | Axios                                  |
| Theme          | next-themes (dark/light mode)          |
| Toasts         | Sonner                                 |
| Fonts          | Geist Sans, Geist Mono, Playfair Display |
| Deployment     | Vercel                                 |

---

## 📁 Project Structure

```
movie-hub-frontend/
├── public/                     # Static assets
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (fonts, providers, navbar, footer)
│   │   ├── page.tsx            # Home page
│   │   ├── globals.css         # Global styles & theme variables
│   │   ├── admin/
│   │   │   ├── page.tsx        # Admin dashboard
│   │   │   ├── media/          # Admin media management
│   │   │   ├── reviews/        # Admin review moderation
│   │   │   └── users/          # Admin user management
│   │   ├── auth/
│   │   │   ├── sign-in/        # Login page
│   │   │   └── sign-up/        # Registration page
│   │   ├── dashboard/
│   │   │   ├── page.tsx        # User dashboard
│   │   │   ├── reviews/        # User's reviews
│   │   │   └── watchlist/      # User's watchlist
│   │   ├── media/
│   │   │   ├── page.tsx        # Browse all media
│   │   │   └── [id]/           # Media detail page
│   │   └── pricing/
│   │       └── page.tsx        # Subscription plans
│   ├── components/
│   │   ├── providers.tsx       # React Query + Theme providers
│   │   ├── comment/            # Comment section components
│   │   ├── home/               # Hero, featured, top-rated, pricing preview
│   │   ├── layout/             # Navbar & Footer
│   │   ├── media/              # Media card & skeleton loader
│   │   ├── pricing/            # Interactive pricing cards (client)
│   │   ├── review/             # Review card, form, section
│   │   └── ui/                 # shadcn/ui primitives
│   ├── lib/
│   │   ├── api.ts              # Axios instance with base URL
│   │   ├── auth-client.ts      # Better Auth React client
│   │   └── utils.ts            # Utility functions (cn, etc.)
│   └── types/
│       └── index.ts            # Shared TypeScript interfaces
├── vercel.json                 # Vercel deployment config
├── next.config.ts              # Next.js configuration
├── components.json             # shadcn/ui config
├── tsconfig.json
└── package.json
```

---

## 📄 Pages

| Route                | Type    | Description                              |
| -------------------- | ------- | ---------------------------------------- |
| `/`                  | Static  | Home — hero, featured, top rated, pricing |
| `/media`             | Static  | Browse all movies & series with filters  |
| `/media/[id]`        | Dynamic | Media details, reviews, comments, trailer|
| `/pricing`           | Static  | Subscription plans (Free/Monthly/Yearly) |
| `/auth/sign-in`      | Static  | Login with email/password or Google      |
| `/auth/sign-up`      | Static  | User registration                        |
| `/dashboard`         | Static  | User dashboard overview                  |
| `/dashboard/reviews` | Static  | User's submitted reviews                 |
| `/dashboard/watchlist`| Static | User's saved watchlist                   |
| `/admin`             | Static  | Admin dashboard with analytics           |
| `/admin/media`       | Static  | Admin media CRUD management              |
| `/admin/reviews`     | Static  | Admin review moderation                  |
| `/admin/users`       | Static  | Admin user management                    |

---

## ✨ Key Features

- **Server & Client Components** — Pages are server components; interactive parts use `"use client"` for optimal performance
- **Dark/Light Mode** — Theme toggle with `next-themes`, persisted in localStorage
- **Responsive Design** — Mobile-first layout, optimized for all screen sizes
- **Real-time Search & Filters** — Search by title, filter by genre, type, rating, platform
- **Stripe Integration** — Monthly & Yearly subscription checkout
- **Review System** — Rate (1–10 stars), write reviews, add spoiler warnings & tags
- **Comments & Likes** — Comment on reviews, like/unlike reviews
- **Watchlist** — Save movies & series to a personal list
- **Admin Panel** — Manage media library, moderate reviews, view statistics
- **Production Fonts** — Playfair Display for headings, Geist Sans for body
- **Skeleton Loaders** — Smooth loading states throughout the app

---

## ⚡ Getting Started

### Prerequisites

- **Node.js** 18+
- **Backend API** running locally or deployed

### Installation

```bash
# Clone the repository
git clone https://github.com/islamemon59/movie-series-portal-frontend.git
cd movie-series-portal-frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your backend API URL
```

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

| Variable              | Description                              |
| --------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (no trailing slash) |

### Run Development Server

```bash
npm run dev
# App runs at http://localhost:3000
```

### Build for Production

```bash
npm run build
npm start
```

---

## 🚀 Deploy to Vercel

1. Import the repository on [vercel.com](https://vercel.com)
2. Set the environment variable:
   - `NEXT_PUBLIC_API_URL` → your deployed backend URL (e.g. `https://movie-series-portal-backend.vercel.app`)
3. Deploy — Vercel auto-detects Next.js and uses the `vercel.json` config

---

## 📜 Available Scripts

| Script          | Description                            |
| --------------- | -------------------------------------- |
| `npm run dev`   | Start dev server with Turbopack        |
| `npm run build` | Create optimized production build      |
| `npm start`     | Serve production build locally         |
| `npm run lint`  | Run ESLint                             |
