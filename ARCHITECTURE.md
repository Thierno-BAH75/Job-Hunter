# 🎯 JobHunter — Architecture Projet

## Vue d'ensemble

**JobHunter** est une application Next.js full-stack d'aide à la recherche d'alternance, combinant scraping d'offres, adaptation automatique de CV via IA, dashboard de suivi et portfolio personnel.

**Stack technique :**
- **Frontend** : Next.js 14 (App Router) + React + Tailwind CSS + shadcn/ui
- **Backend** : Next.js API Routes (Route Handlers)
- **Base de données** : Supabase (PostgreSQL) + Prisma ORM
- **IA** : API Claude (Anthropic) pour l'adaptation des CV
- **Scraping** : Puppeteer / Cheerio + APIs officielles
- **Auth** : Supabase Auth (magic link ou GitHub OAuth)
- **Déploiement** : Vercel

---

## 🏗️ Architecture technique

```
jobhunter/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Layout principal (Header, Footer, Providers)
│   │   ├── page.tsx                  # Landing page / Dashboard
│   │   ├── globals.css               # Styles globaux + Tailwind
│   │   │
│   │   ├── (auth)/                   # Routes authentification
│   │   │   ├── login/page.tsx
│   │   │   └── callback/route.ts     # Supabase auth callback
│   │   │
│   │   ├── dashboard/                # Dashboard principal
│   │   │   ├── page.tsx              # Vue d'ensemble (stats, offres récentes)
│   │   │   ├── offers/page.tsx       # Liste des offres scrapées
│   │   │   ├── applications/page.tsx # Suivi des candidatures
│   │   │   └── settings/page.tsx     # Paramètres (critères, CV de base)
│   │   │
│   │   ├── portfolio/                # Portfolio public
│   │   │   └── page.tsx
│   │   │
│   │   └── api/                      # API Routes (backend)
│   │       ├── scraper/
│   │       │   ├── route.ts          # POST: lancer un scraping
│   │       │   ├── cron/route.ts     # GET: endpoint pour cron job
│   │       │   └── providers/
│   │       │       ├── linkedin.ts
│   │       │       ├── indeed.ts
│   │       │       ├── wttj.ts       # Welcome to the Jungle
│   │       │       ├── francetravail.ts
│   │       │       └── hellowork.ts
│   │       │
│   │       ├── cv/
│   │       │   ├── adapt/route.ts    # POST: adapter CV selon offre
│   │       │   ├── generate/route.ts # POST: générer PDF du CV adapté
│   │       │   └── base/route.ts     # GET/PUT: CV de base (données)
│   │       │
│   │       ├── offers/
│   │       │   ├── route.ts          # GET: liste offres, POST: ajout manuel
│   │       │   └── [id]/route.ts     # GET/PATCH/DELETE: offre individuelle
│   │       │
│   │       └── applications/
│   │           ├── route.ts          # GET/POST: candidatures
│   │           └── [id]/route.ts     # PATCH: mise à jour statut
│   │
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Sidebar.tsx           # Navigation dashboard
│   │   ├── dashboard/
│   │   │   ├── StatsCards.tsx         # Cartes de statistiques
│   │   │   ├── OfferCard.tsx         # Carte d'une offre
│   │   │   ├── OfferTable.tsx        # Table des offres
│   │   │   ├── ApplicationTracker.tsx # Kanban/liste des candidatures
│   │   │   └── ScraperControl.tsx    # Bouton lancer scraping
│   │   └── portfolio/
│   │       ├── Hero.tsx
│   │       ├── Skills.tsx
│   │       ├── Experience.tsx
│   │       └── Contact.tsx
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # Supabase client (browser)
│   │   │   ├── server.ts             # Supabase client (server)
│   │   │   └── middleware.ts         # Auth middleware
│   │   ├── scrapers/
│   │   │   ├── base.ts              # Interface commune ScraperProvider
│   │   │   ├── linkedin.ts          # Scraper LinkedIn
│   │   │   ├── indeed.ts            # Scraper Indeed
│   │   │   ├── wttj.ts              # API Welcome to the Jungle
│   │   │   ├── francetravail.ts     # API France Travail (officielle)
│   │   │   └── hellowork.ts         # Scraper HelloWork
│   │   ├── ai/
│   │   │   ├── claude.ts            # Client API Claude
│   │   │   ├── cv-adapter.ts        # Logique d'adaptation du CV
│   │   │   └── prompts.ts           # Prompts structurés
│   │   ├── cv/
│   │   │   └── generator.ts         # Génération PDF (ReportLab ou jsPDF)
│   │   └── utils/
│   │       ├── filters.ts           # Filtres d'offres
│   │       ├── deduplication.ts     # Dédoublonnage cross-plateformes
│   │       └── scoring.ts           # Score de pertinence offre/profil
│   │
│   ├── types/
│   │   ├── offer.ts                 # Type Offer
│   │   ├── application.ts           # Type Application
│   │   ├── cv.ts                    # Type CV data
│   │   └── scraper.ts              # Types scraper
│   │
│   └── hooks/
│       ├── useOffers.ts             # Hook React Query pour offres
│       ├── useApplications.ts       # Hook pour candidatures
│       └── useScraper.ts            # Hook pour lancer scraping
│
├── prisma/
│   └── schema.prisma                # Schéma BDD
│
├── supabase/
│   └── migrations/                  # Migrations SQL
│
├── public/
│   ├── cv-base.pdf                  # CV de base (template)
│   └── assets/
│
├── .env.local                       # Variables d'environnement
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

## 📦 Schéma Base de Données (Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String        @id @default(uuid())
  email         String        @unique
  name          String?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  
  cvData        CvData?
  offers        Offer[]
  applications  Application[]
  scraperConfigs ScraperConfig[]
}

model Offer {
  id            String      @id @default(uuid())
  userId        String
  user          User        @relation(fields: [userId], references: [id])
  
  // Infos de l'offre
  title         String
  company       String
  location      String
  description   String      @db.Text
  url           String
  source        Source       // Plateforme d'origine
  sourceId      String?     // ID sur la plateforme source
  
  // Métadonnées extraites par IA
  keywords      String[]    // Mots-clés extraits
  matchScore    Float?      // Score de pertinence 0-100
  contractType  ContractType
  salary        String?
  
  // Statut
  status        OfferStatus @default(NEW)
  isBookmarked  Boolean     @default(false)
  
  // Dates
  publishedAt   DateTime?
  scrapedAt     DateTime    @default(now())
  expiresAt     DateTime?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  
  application   Application?
  adaptedCv     AdaptedCv?
  
  @@unique([source, sourceId])
  @@index([userId, status])
  @@index([userId, matchScore])
}

model Application {
  id            String            @id @default(uuid())
  userId        String
  user          User              @relation(fields: [userId], references: [id])
  offerId       String            @unique
  offer         Offer             @relation(fields: [offerId], references: [id])
  
  status        ApplicationStatus @default(TO_APPLY)
  appliedAt     DateTime?
  followUpAt    DateTime?         // Date de relance prévue
  responseAt    DateTime?
  notes         String?           @db.Text
  
  createdAt     DateTime          @default(now())
  updatedAt     DateTime          @updatedAt
  
  @@index([userId, status])
}

model AdaptedCv {
  id            String    @id @default(uuid())
  offerId       String    @unique
  offer         Offer     @relation(fields: [offerId], references: [id])
  
  // Données du CV adapté
  adaptedData   Json      // JSON structuré du CV modifié
  pdfUrl        String?   // URL du PDF généré
  changes       Json      // Résumé des modifications apportées
  
  createdAt     DateTime  @default(now())
}

model CvData {
  id            String    @id @default(uuid())
  userId        String    @unique
  user          User      @relation(fields: [userId], references: [id])
  
  // Données structurées du CV de base
  personalInfo  Json      // nom, email, tel, adresse, LinkedIn
  summary       String    @db.Text
  experience    Json      // [{title, company, dates, description, skills}]
  education     Json      // [{diploma, school, dates, description}]
  skills        Json      // {technical: [], soft: [], languages: []}
  certifications Json?
  projects      Json?
  
  updatedAt     DateTime  @updatedAt
}

model ScraperConfig {
  id            String    @id @default(uuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  
  // Critères de recherche
  keywords      String[]  // ["alternance cybersécurité", "alternance réseaux"]
  locations     String[]  // ["Paris", "Île-de-France", "Remote"]
  sources       Source[]  // Plateformes à scraper
  contractTypes ContractType[]
  
  // Planification
  isActive      Boolean   @default(true)
  cronSchedule  String    @default("0 8 * * *") // Tous les jours à 8h
  lastRunAt     DateTime?
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

// Enums
enum Source {
  LINKEDIN
  INDEED
  WELCOME_TO_THE_JUNGLE
  FRANCE_TRAVAIL
  HELLOWORK
  MANUAL
}

enum ContractType {
  ALTERNANCE
  STAGE
  CDI
  CDD
  FREELANCE
}

enum OfferStatus {
  NEW
  REVIEWED
  BOOKMARKED
  APPLIED
  REJECTED_BY_ME
  EXPIRED
}

enum ApplicationStatus {
  TO_APPLY
  APPLIED
  FOLLOW_UP
  INTERVIEW_SCHEDULED
  INTERVIEW_DONE
  OFFER_RECEIVED
  ACCEPTED
  REJECTED
  NO_RESPONSE
}
```

---

## 🔌 Sources de données (Phase 1)

### 1. France Travail — API officielle ✅
- **URL** : https://francetravail.io/data/api/offres-emploi
- **Auth** : OAuth2 (client_credentials)
- **Avantage** : Légal, fiable, bien documenté
- **Filtres** : mot-clé, lieu, type contrat, domaine

### 2. Welcome to the Jungle — API publique ✅
- **URL** : Leur site expose une API GraphQL interne
- **Méthode** : Requêtes GraphQL sur leur endpoint public
- **Avantage** : Beaucoup d'offres tech/startup

### 3. Indeed — Scraping 🟡
- **Méthode** : Cheerio (parsing HTML) — pas d'API publique
- **Attention** : Rate limiting, rotation user-agent
- **Alternative** : RapidAPI (Indeed API non-officielle)

### 4. LinkedIn — Scraping complexe 🔴
- **Difficulté** : Anti-bot agressif, auth requise
- **Alternative recommandée** : 
  - Google Jobs API (indexe LinkedIn)
  - RapidAPI LinkedIn scraper
  - Notifications RSS LinkedIn

### 5. HelloWork — Scraping 🟡
- **Méthode** : Cheerio (HTML relativement simple)
- **Site** : hellowork.com

### Stratégie recommandée
1. **Commencer par France Travail** (API officielle, zéro risque légal)
2. **Ajouter WTTJ** (API GraphQL, offres tech de qualité)
3. **Puis Indeed + HelloWork** (scraping léger)
4. **LinkedIn en dernier** (le plus complexe)

---

## 🤖 Adaptation du CV (Phase 2)

### Flow
```
Offre sélectionnée
       ↓
Extraction mots-clés (Claude API)
       ↓
Comparaison avec CV de base
       ↓
Génération CV adapté (Claude API)
  - Réorganise les compétences
  - Met en avant l'expérience pertinente  
  - Adapte le résumé/accroche
  - Suggère des mots-clés à ajouter
       ↓
Génération PDF (ReportLab/jsPDF)
       ↓
Stockage Supabase Storage
```

### Prompt Claude (simplifié)
```
Rôle : Expert RH et rédacteur de CV technique

Entrées :
- CV de base (JSON structuré)
- Offre d'emploi (titre, description, compétences)

Tâches :
1. Extraire les 10 compétences/mots-clés les plus importants de l'offre
2. Identifier les correspondances avec le CV de base
3. Réorganiser et adapter le CV pour maximiser le match
4. Adapter l'accroche professionnelle
5. Retourner le CV adapté en JSON + un résumé des changements
```

---

## 📊 Dashboard (Phase 3)

### Vues principales
- **Vue d'ensemble** : Stats (offres trouvées, postulées, taux réponse), graphiques
- **Offres** : Table filtrable/triable avec score de pertinence, actions rapides
- **Candidatures** : Kanban board (colonnes = statuts)
- **Paramètres** : Critères de recherche, CV de base, planning scraping

---

## 🔐 Variables d'environnement

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Claude API
ANTHROPIC_API_KEY=

# France Travail API
FRANCE_TRAVAIL_CLIENT_ID=
FRANCE_TRAVAIL_CLIENT_SECRET=

# Optionnel
RAPIDAPI_KEY=
```

---

## 📅 Roadmap

### Sprint 1 (Semaine 1-2) — Fondations
- [x] Architecture projet
- [ ] Setup Next.js + Tailwind + shadcn/ui
- [ ] Setup Supabase + Prisma + migrations
- [ ] Auth basique (Supabase Auth)
- [ ] Scraper France Travail (API officielle)
- [ ] Page liste des offres (basique)

### Sprint 2 (Semaine 3-4) — Scraping étendu
- [ ] Scraper WTTJ
- [ ] Scraper Indeed
- [ ] Scraper HelloWork
- [ ] Dédoublonnage cross-plateformes
- [ ] Score de pertinence basique

### Sprint 3 (Semaine 5-6) — IA & CV
- [ ] Intégration API Claude
- [ ] Adaptation automatique du CV
- [ ] Génération PDF
- [ ] Stockage CV adaptés

### Sprint 4 (Semaine 7-8) — Dashboard complet
- [ ] Kanban candidatures
- [ ] Statistiques et graphiques
- [ ] Système de relances/rappels
- [ ] Cron jobs (scraping automatique)

### Sprint 5 (Semaine 9-10) — Portfolio & Polish
- [ ] Portfolio public
- [ ] Responsive design
- [ ] Tests
- [ ] Déploiement Vercel
