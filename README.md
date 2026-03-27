# 🎯 JobHunter

**Outil SaaS personnel pour la recherche d'alternance en Cybersécurité & Réseaux.**

Scraping automatique d'offres, adaptation de CV par IA, dashboard Kanban de suivi, module OSINT entreprises.

## 🚀 Quick Start

### 1. Prérequis

- **Node.js** 18+ (`node --version`)
- **npm** ou **pnpm**
- Un compte **Supabase** (gratuit) : [supabase.com](https://supabase.com)

### 2. Créer le projet Supabase

1. Va sur [supabase.com](https://supabase.com) → **New Project**
2. Choisis un nom (ex: `jobhunter`), un mot de passe DB, et la région `eu-west-3` (Paris)
3. Attends que le projet soit créé (~1 min)

### 3. Récupérer les clés

Dans ton projet Supabase :

- **Settings → API** :
  - `Project URL` → c'est ton `NEXT_PUBLIC_SUPABASE_URL`
  - `anon public` → c'est ton `NEXT_PUBLIC_SUPABASE_ANON_KEY`

- **Settings → Database → Connection string** :
  - `URI` → c'est ton `DATABASE_URL` (ajoute `?pgbouncer=true` à la fin)
  - Pour `DIRECT_URL`, même URL mais avec le port `5432` au lieu de `6543`

### 4. Activer l'Auth Supabase

Dans ton projet Supabase :

- **Authentication → Providers** :
  - Active **Email** (magic link activé par défaut)
  - Optionnel : Active **GitHub** (crée une OAuth App sur GitHub d'abord)

- **Authentication → URL Configuration** :
  - `Site URL` : `http://localhost:3000`
  - `Redirect URLs` : `http://localhost:3000/api/auth/callback`

### 5. API France Travail (optionnel pour le Sprint 1)

1. Va sur [francetravail.io/data/api](https://francetravail.io/data/api)
2. Crée un compte → Crée une application
3. Active l'API "Offres d'emploi v2"
4. Récupère `Client ID` et `Client Secret`

### 6. Installation

```bash
# Cloner le repo
git clone <ton-repo>
cd jobhunter

# Installer les dépendances
npm install

# Copier les variables d'environnement
cp .env.example .env.local
# → Remplis les valeurs dans .env.local

# Pousser le schéma vers Supabase
npx prisma db push

# Générer le client Prisma
npx prisma generate

# Lancer en dev
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000) 🎉

### 7. Vérifier la BDD

```bash
# Ouvrir Prisma Studio (interface visuelle de la BDD)
npx prisma studio
```

Ou va sur Supabase → **Table Editor** pour voir tes tables.

---

## 📁 Structure du projet

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── (auth)/login/       # Page de connexion
│   ├── dashboard/          # Dashboard principal
│   │   ├── offers/         # Liste des offres
│   │   ├── applications/   # Kanban candidatures
│   │   └── settings/       # Paramètres
│   └── api/                # API Routes
│       ├── scraper/        # Endpoints scraping
│       ├── offers/         # CRUD offres
│       └── auth/           # Auth callback
├── components/             # Composants React
│   ├── layout/             # Sidebar, Header
│   └── dashboard/          # ScraperControl, OfferCard...
├── lib/                    # Logique métier
│   ├── scrapers/           # Scrapers (France Travail, etc.)
│   ├── supabase/           # Clients Supabase
│   └── utils/              # Helpers
└── types/                  # Types TypeScript
```

## 🗺️ Roadmap

- [x] **Sprint 1** : Setup + Auth + France Travail + Dashboard
- [ ] **Sprint 2** : WTTJ + Indeed + HelloWork + Import CSV
- [ ] **Sprint 3** : Claude API (adaptation CV) + OSINT basique
- [ ] **Sprint 4** : Kanban drag & drop + Statistiques
- [ ] **Sprint 5** : Extension Chrome + Gmail sync + Portfolio

---

## ⚡ Stack

| Techno | Usage |
|--------|-------|
| Next.js 14 | Framework fullstack (App Router) |
| TypeScript | Typage statique |
| Supabase | PostgreSQL + Auth + Storage |
| Prisma | ORM typé |
| Tailwind CSS | Styling (Dark Mode) |
| shadcn/ui | Composants UI |
| Claude API | IA (adaptation CV, analyse) |
| Zod | Validation des données |

---

Built by **Thierno BAH** — Master IRS Cybersécurité 🛡️
