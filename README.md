# LinkForge - Monetized Link Platform

Base complete d'une plateforme SaaS de monetisation de liens (style Linkvertise / AdMaven / CrakRevenue) avec Next.js 14, TailwindCSS, Framer Motion, NextAuth et PostgreSQL.

## Stack

- Frontend: Next.js 14 (App Router), TailwindCSS, Framer Motion
- Backend: API Routes Next.js
- DB: PostgreSQL + Prisma ORM
- Auth: NextAuth (JWT session) + endpoint JWT custom
- Visual: Recharts, react-three-fiber, Drei, Spline

## Features incluses

- Inscription / connexion / deconnexion
- Dashboard utilisateur (clics, revenus estimes, historique, graphique)
- Gestion profil utilisateur
- Recuperation + reset mot de passe
- Roles `ADMIN` / `USER`
- Generation lien monetise avec slug unique (`/go/[slug]`)
- Page intermediaire monetisation avec:
  - timer
  - pub sponsorisee
  - video webm/mp4
  - scene 3D (`react-three-fiber`)
  - scene Spline
- Admin panel:
  - voir utilisateurs
  - voir liens
  - bloquer utilisateur
  - supprimer lien
- Securite:
  - validation URL (zod)
  - rate limiting anti-spam
  - captcha (Turnstile optionnel)
- UX:
  - design SaaS moderne
  - dark mode + toggle
  - responsive mobile
  - SEO de base (metadata + OG)

## Structure

- `app/`
  - `dashboard`
  - `login`
  - `register`
  - `go/[slug]`
  - `admin`
  - `api/*`
- `components/`
  - `LinkGenerator`
  - `StatsCard`
  - `Navbar`
  - `3DHero` / `ThreeDHero`
  - `AdContainer`
- `lib/`
  - `db.js`
  - `auth.js`
  - `utils.js`
- `prisma/`
  - `schema.prisma`
  - `seed.js`

## Installation

1. Installer les dependances:

```bash
npm install
```

2. Copier l'env et configurer:

```bash
cp .env.example .env
```

Sur Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Lancer PostgreSQL et verifier `DATABASE_URL` dans `.env`.

4. Migrer + generer Prisma client:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

5. Seed de la base:

```bash
npm run prisma:seed
```

6. Lancer l'app:

```bash
npm run dev
```

## Endpoints API principaux

- `POST /api/link/create`
- `GET /api/link/[slug]`
- `GET /api/stats`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

## Exemple utilisateur seed

- Admin:
  - email: `admin@example.com` (ou valeur `ADMIN_EMAIL`)
  - password: `Admin123!`
- Demo:
  - email: `demo@linkflow.app`
  - password: `Demo12345!`

## Exemple lien seed

- `http://localhost:3000/go/abc123`
- destination: `https://vercel.com`

## Captcha

Le captcha Turnstile est active seulement si `TURNSTILE_SECRET_KEY` est renseigne.
En local vide, le champ captcha reste optionnel.

## Production

- Vercel: configurer les variables d'environnement (`DATABASE_URL`, `NEXTAUTH_SECRET`, etc.)
- VPS: utiliser `npm run build && npm run start`
- Ajouter un provider email (Resend/Sendgrid/etc.) pour envoyer le lien de reset en production.
