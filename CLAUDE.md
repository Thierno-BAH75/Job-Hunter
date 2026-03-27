# CLAUDE.md — Contexte complet du projet JobHunter

## 🎯 Qui suis-je

Je suis **Thierno BAH**, ingénieur systèmes, réseaux et cybersécurité basé à Paris (18e).
- **Formation actuelle** : Mastère CARE (Cyber Administrateur des Réseaux d'Entreprises) à l'AFORP — terminé.
- **Objectif** : Trouver une **alternance pour un Master IRS** (Ingénierie des Réseaux et Systèmes), **option Cybersécurité**.
- **Parcours** : BTS SIO SISR → Licence Pro Cybersécurité & DevOps (Paris-Saclay) → Mastère CARE → Master IRS (en recherche d'alternance).
- **Dernière expérience** : Apprenti Ingénieur Sécurité Réseau Système chez KISS (Keep It Simple Solutions, Champigny-sur-Marne) — supervision Zabbix, VLANs, Proxmox, Hyper-V, firewall, stockage DELL EqualLogic.
- **Compétences clés** : Active Directory, DNS, DHCP, VPN, firewalls (pfsense, Fortinet), virtualisation (Proxmox, VMware, Hyper-V, ESXi), monitoring (Zabbix, PRTG), SIEM (Security Onion, Snort, Suricata, ELK), Python, PowerShell, Bash, JavaScript.

## 📦 Qu'est-ce que JobHunter

**JobHunter** est un outil SaaS personnel pour automatiser ma recherche d'alternance en cybersécurité/réseaux. Il combine :

1. **Scraping massif d'offres** depuis France Travail (API officielle), Welcome to the Jungle, Indeed, HelloWork, et d'autres jobboards.
2. **Adaptation automatique de CV** via l'API Claude (Anthropic) — analyse de l'offre, extraction des mots-clés, réorganisation du CV.
3. **Dashboard Kanban interactif** pour suivre les candidatures avec drag & drop.
4. **Module OSINT** pour enrichir les données entreprises (Pappers, Wappalyzer, Hunter.io).
5. **Import CSV/Excel** de listes d'entreprises et contacts.
6. **Génération IA** de cold DMs LinkedIn, emails de relance, lettres de motivation.
7. **Auto-Kanban** via Gmail/Outlook API (détection automatique des réponses).

## 🛠️ Stack technique

| Couche | Technologie |
|--------|-------------|
| Framework | **Next.js 14** (App Router, TypeScript) |
| Styling | **Tailwind CSS** + **shadcn/ui** (Dark Mode obligatoire) |
| Base de données | **Supabase** (PostgreSQL managé) |
| ORM | **Prisma** |
| Auth | **Supabase Auth** (magic link / OAuth) |
| IA | **API Claude** (Anthropic) — `claude-sonnet-4-20250514` |
| Drag & Drop | **dnd-kit** (Kanban board) |
| Graphiques | **recharts** (stats de ROI) |
| Import fichiers | **papaparse** (CSV) + **xlsx** (Excel) |
| Déploiement | **Vercel** |

## 📂 Structure du projet

```
jobhunter/
├── prisma/schema.prisma          # Schéma BDD complet (14 modèles)
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout (Geist fonts, ThemeProvider, dark mode)
│   │   ├── page.tsx               # Redirect → /dashboard
│   │   ├── globals.css            # Tailwind + CSS variables light/dark
│   │   ├── (auth)/login/page.tsx  # Page de login Supabase
│   │   ├── api/
│   │   │   ├── scraper/route.ts   # POST: lancer scraping, GET: scrapers dispo
│   │   │   └── offers/route.ts    # GET: liste offres avec filtres/pagination
│   │   └── dashboard/
│   │       ├── layout.tsx         # Layout avec Sidebar
│   │       ├── page.tsx           # Vue d'ensemble (stats cards)
│   │       └── offers/page.tsx    # Liste des offres + bouton scraping
│   ├── components/
│   │   ├── ThemeProvider.tsx       # Dark/light mode context
│   │   ├── layout/Sidebar.tsx     # Navigation principale
│   │   └── dashboard/             # OfferCard, ScraperControl
│   ├── lib/
│   │   ├── prisma.ts              # Singleton Prisma client
│   │   ├── supabase/client.ts     # Supabase browser client
│   │   ├── supabase/server.ts     # Supabase server client
│   │   ├── scrapers/
│   │   │   ├── base.ts            # Interface ScraperProvider
│   │   │   ├── france-travail.ts  # ✅ Scraper France Travail (API OAuth2)
│   │   │   └── registry.ts       # Registre des scrapers
│   │   └── utils.ts               # cn(), formatDate, getSourceLabel, etc.
│   └── middleware.ts              # Auth middleware (protège /dashboard)
├── .env.example                   # Template des variables d'environnement
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## 🗄️ Schéma Prisma (14 modèles)

Le schéma est **complet et prêt pour toute la roadmap**. Voici les modèles :

| Modèle | Rôle | Table SQL |
|--------|------|-----------|
| `User` | Utilisateur (auth Supabase) | `users` |
| `Company` | Entreprise + données OSINT (SIRET, stackTech, taille, etc.) | `companies` |
| `Contact` | Contacts RH/tech liés aux entreprises | `contacts` |
| `JobOffer` | Offres d'emploi scrapées (40+ sources possibles via enum JobSource) | `job_offers` |
| `Application` | Candidatures avec statut Kanban + kanbanOrder pour dnd-kit | `applications` |
| `ApplicationStatusHistory` | Historique des changements de statut (pour analytics + auto-kanban) | `application_status_history` |
| `Communication` | Emails, DMs LinkedIn, appels envoyés/reçus | `communications` |
| `CvVersion` | Versions du CV (base + adaptées par offre) | `cv_versions` |
| `AuditOsint` | Logs des scans OSINT (Pappers, Hunter.io, Wappalyzer) | `audit_osint` |
| `ScraperConfig` | Configuration des critères de scraping | `scraper_configs` |
| `ScraperRun` | Historique des runs de scraping | `scraper_runs` |
| `ImportJob` | Imports CSV/Excel avec mapping colonnes | `import_jobs` |
| `EmailSyncLog` | Logs de synchro Gmail/Outlook | `email_sync_logs` |
| `Notification` | Alertes : offre pertinente, relance due, réponse détectée, entretien | `notifications` |

**Conventions Prisma** :
- Tous les IDs sont des UUID (`@db.Uuid`).
- Les noms de tables et colonnes SQL sont en snake_case (`@@map` / `@map`).
- `directUrl` configuré pour le connection pooling Supabase (PgBouncer).
- Contrainte unique `@@unique([source, sourceId])` sur JobOffer pour éviter les doublons cross-scraping.

## 🔌 APIs et sources de données — INVENTAIRE COMPLET

### ✅ Implémenté — France Travail (Sprint 1)
- **API** : `https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search`
- **Auth** : OAuth2 client_credentials → `https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=/partenaire`
- **Scope** : `api_offresdemploiv2 o2dsoffre`
- **Rate limit** : 1 requête/seconde
- **Fichier** : `src/lib/scrapers/france-travail.ts`
- **Filtres implémentés** : motsCles, typeContrat (CCE=alternance), region/département

### 🔴 PRIORITAIRE — La Bonne Alternance (Sprint 2)
- **API** : `https://labonnealternance.apprentissage.beta.gouv.fr/api/v1/jobs`
- **Auth** : Aucune (API ouverte) ou clé API simple
- **Documentation** : https://labonnealternance.apprentissage.beta.gouv.fr/api-docs
- **Pourquoi prioritaire** : API GRATUITE du gouvernement, spécialisée 100% alternance. C'est LA source la plus pertinente pour la recherche de Thierno. Elle agrège des offres de France Travail + offres spontanées auprès d'entreprises qui recrutent en alternance.
- **Endpoints utiles** : `/jobs` (offres), `/formations` (formations associées), `/jobsEtFormations` (les deux combinés)
- **Filtres** : ROME code, latitude/longitude + rayon, caller (identifiant appelant)

### 🔴 PRIORITAIRE — 1jeune1solution (Sprint 2)
- **URL** : `https://www.1jeune1solution.gouv.fr/`
- **Méthode** : Scraping ou API interne. NOTE : beaucoup d'offres sont les mêmes que La Bonne Alternance et France Travail (sources gouvernementales partagées). Vérifier s'il y a des offres exclusives avant de coder un scraper dédié.
- **Alternative** : Peut-être couvert par La Bonne Alternance + France Travail combinés. À tester.

### Scrapers Sprint 2 — Généralistes prioritaires
| Source | Méthode | Difficulté | Notes |
|--------|---------|------------|-------|
| **Welcome to the Jungle** | API GraphQL interne | 🟡 Moyenne | Beaucoup d'offres tech/startup, endpoint public |
| **Indeed** | Scraping HTML (Cheerio) | 🟡 Moyenne | Pas d'API publique. Rate limiting. Rotation user-agent. |
| **HelloWork** | Scraping HTML (Cheerio) | 🟢 Facile | HTML relativement simple |

### Scrapers Sprint 3 — Généralistes secondaires
| Source | Méthode | Difficulté | Notes |
|--------|---------|------------|-------|
| **LinkedIn** | **Clay** (enrichissement) ou RapidAPI | 🟡 Moyenne | Clay scrape LinkedIn légalement (profils, posts, emails, entreprises). 150+ sources de données. Alternative : RapidAPI ou Google Jobs API. |
| **APEC** | API existante | 🟡 Moyenne | Pertinent pour offres cadre/master. Nécessite inscription. |
| **Glassdoor** | Scraping | 🟡 Moyenne | Surtout utile pour enrichir les fiches Company (avis, notes). |
| **Monster** | Scraping | 🟡 Moyenne | Agrégateur, beaucoup de doublons avec Indeed. |
| **Jooble** | API disponible | 🟢 Facile | Méta-moteur, agrège d'autres sources. |
| **Meteojob** | Scraping | 🟡 Moyenne | Offres variées, interface assez standard. |

### Scrapers Sprint 4 — Sites étudiants / alternance
| Source | Méthode | Difficulté | Notes |
|--------|---------|------------|-------|
| **JobTeaser** | Scraping | 🟡 Moyenne | Plateforme écoles/universités. Accès parfois restreint par école. |
| **L'Étudiant** | Scraping | 🟢 Facile | Section alternance bien fournie. |
| **Studyrama Emploi** | Scraping | 🟢 Facile | Offres alternance + stage. |
| **Stage.fr** | Scraping | 🟢 Facile | Stages + alternance. |
| **Capcampus** | Scraping | 🟢 Facile | Jobs étudiants + alternance. |
| **Myfuture** | Scraping | 🟢 Facile | Offres alternance jeunes. |
| **Walt Community** | Scraping | 🟢 Facile | Communauté dédiée alternance. |
| **Viadeo** | Scraping | 🟢 Facile | Réseau pro français, moins actif mais offres existantes. |

### Scrapers Sprint 4 — Spécialisés Tech / Cyber
| Source | Méthode | Difficulté | Notes |
|--------|---------|------------|-------|
| **Cyberjobs.fr** | Scraping | 🟢 Facile | 🎯 LE site spécialisé cybersécurité français. Prioritaire. |
| **WeLoveDevs** | API ou scraping | 🟢 Facile | Offres dev/tech, alternance incluse. |
| **LesJeudis** | Scraping | 🟢 Facile | Offres IT/digital, historique. |
| **ChooseYourBoss** | Scraping | 🟡 Moyenne | Candidature inversée, profil tech mis en avant. |
| **YourJAM** (ex-Oliver JAM) | Scraping | 🟡 Moyenne | Offres tech/startup. |
| **DogFinance** | Scraping | 🟡 Moyenne | Finance/tech, quelques offres cyber. |
| **Place de l'Emploi Public** | Scraping ou API | 🟡 Moyenne | Offres collectivités/ministères (ANSSI, DGSI, etc.). Très pertinent pour cyber. |
| **Portails CCI** | Scraping | 🟡 Moyenne | Chambres de commerce, offres alternance locales. |

### APIs OSINT (Sprint 5)
- **Clay** : `https://api.clay.com/` — LA solution pour LinkedIn. Enrichissement de profils (job title, email, entreprise, posts récents), scraping LinkedIn légal via leur infra, 150+ sources de données intégrées (waterfall enrichment : teste provider A, puis B, puis C jusqu'à trouver la donnée). Aussi utilisable pour enrichir les entreprises (stack tech, funding, taille). Plan gratuit disponible. C'est Clay qui remplace le scraping LinkedIn direct (anti-bot).
- **Pappers** : `https://api.pappers.fr/v2/` — infos entreprise via SIRET/SIREN (effectifs, CA, dirigeants). Freemium.
- **Hunter.io** : `https://api.hunter.io/v2/` — vérification email, recherche de contacts. 25 requêtes/mois gratuites.
- **Wappalyzer** : Détection de la stack tech d'un site web. API payante, alternative open-source possible.
- **Societeinfo** : Alternative à Pappers, données entreprises françaises.

### APIs avancées (Sprint 5+)
- **Gmail API** : Lecture des emails pour l'Auto-Kanban. OAuth2 Google.
- **Outlook API** : Même chose via Microsoft Graph API.
- **Claude API** : `claude-sonnet-4-20250514` pour adaptation CV, génération messages, analyse offres.

## 🚦 Roadmap par sprints — COMPLÈTE

### Sprint 1 — Fondations (EN COURS)
- [x] Architecture projet + schema.prisma complet (14 modèles, 40+ sources dans l'enum)
- [x] Setup Next.js + Tailwind + shadcn/ui (dark mode)
- [x] Clients Supabase (browser + server) + middleware auth
- [x] Scraper France Travail (API officielle)
- [x] API routes : POST /api/scraper, GET /api/offers
- [x] Dashboard + Sidebar + page offres
- [ ] **À FAIRE** : Vérifier que tout compile (`npm run dev`)
- [ ] **À FAIRE** : Setup Supabase (créer projet, remplir .env.local)
- [ ] **À FAIRE** : `npx prisma db push` (créer les tables)
- [ ] **À FAIRE** : Tester le scraping France Travail end-to-end
- [ ] **À FAIRE** : Créer un User temporaire en BDD pour les tests

### Sprint 2 — Scraping ciblé + IA Messages + Postuler rapidement
**Objectif : avoir des offres ET pouvoir postuler avec des messages IA dès ce sprint.**
- [ ] 🔴 Scraper **La Bonne Alternance** (API gratuite alternance — PRIORITÉ MAX)
- [ ] Scraper **Welcome to the Jungle** (API GraphQL)
- [ ] Scraper **Indeed** (Cheerio)
- [ ] Module **import CSV/Excel** (`papaparse` + `xlsx`) — Thierno a des fichiers Excel d'entreprises/contacts
- [ ] **Score de pertinence** basique (matching mots-clés profil vs offre → 0-100)
- [ ] **Dédoublonnage** cross-plateformes (par titre + entreprise + lieu)
- [ ] 🔴 Intégration **API Claude** pour **génération de cold DMs LinkedIn** personnalisés
- [ ] 🔴 Génération d'**emails de relance** contextuels
- [ ] 🔴 Génération de **lettres de motivation** contextuelles
- [ ] 🔴 **Bouton "Postuler en 1 clic"** sur chaque offre : ouvre un panneau avec le CV, le message prêt à copier, et le lien direct vers l'offre. Workflow : clic → message copié → lien ouvert → postulé.
- [ ] **Anti-Crash** : vérification de cohérence (bon nom entreprise/poste) avant envoi

### Sprint 3 — Kanban + Tracking + Relances
**Objectif : suivre visuellement toutes les candidatures et ne rien oublier.**
- [ ] **Kanban drag & drop** avec `dnd-kit` (afficher 5 colonnes : À postuler, Postulé, Relance, Entretien, Terminé — les 11 statuts restent dans l'enum, les autres accessibles via menu dans la carte)
- [ ] Historique des statuts (`ApplicationStatusHistory`)
- [ ] Système de **relances/rappels** (followUpAt, notifications J+7/J+14)
- [ ] **Stats et graphiques** avec `recharts` (taux réponse par plateforme, funnel, évolution)
- [ ] Système de **notifications** (nouvelle offre score > 80%, relance à faire, réponse reçue)
- [ ] **Cron jobs** pour scraping automatique (Vercel Cron, Lun-Ven 8h)

### Sprint 4 — Scrapers étendus + CV IA avancé
**Objectif : maximiser les sources d'offres et peaufiner l'adaptation du CV.**
- [ ] **Adaptation automatique du CV** complète (JSON structuré → modifications IA → génération PDF → versioning)
- [ ] Intégration Claude pour **analyse d'offres** (résumé, compétences, red flags)
- [ ] **Actus récentes entreprise** : Claude résume les dernières news pour enrichir la candidature
- [ ] Scrapers prioritaires restants : **HelloWork** (Cheerio), **Cyberjobs.fr** 🎯 (cyber FR), **1jeune1solution** (vérifier si couvert par LBA + FT)
- [ ] Scrapers secondaires : **LinkedIn** (via **Clay** — enrichissement profils, emails, posts), **APEC**, **Glassdoor** (avis entreprises), **Monster**, **Jooble**, **Meteojob**
- [ ] Scrapers étudiants : **JobTeaser**, **L'Étudiant**, **Studyrama**, **Stage.fr**, **Capcampus**, **Myfuture**, **Walt Community**, **Viadeo**
- [ ] Scrapers tech/cyber : **WeLoveDevs**, **LesJeudis**, **ChooseYourBoss**, **YourJAM**, **DogFinance**, **Place de l'Emploi Public**, **Portails CCI**
- [ ] NOTE : coder les scrapers au fur et à mesure. Les 5-6 plus rentables d'abord (LBA, WTTJ, Indeed, Cyberjobs, HelloWork sont déjà faits). Le reste est du bonus — utiliser l'import CSV ou l'extension Chrome si un scraper est trop galère à maintenir.

### Sprint 5 — OSINT + Automatisations avancées
- [ ] Module **OSINT entreprise** (Pappers, Wappalyzer, Societeinfo)
- [ ] **Enrichissement contacts** (Hunter.io, LinkedIn, GitHub)
- [ ] **Auto-Kanban** via Gmail API / Outlook API (détection réponses → déplacement carte)
- [ ] **Extension Chrome** (capture d'offres + form-filler Workday/Taleo)
- [ ] **Portfolio public** (page partageable : parcours, compétences, projets)
- [ ] **Notifications avancées** (email/push : nouvelle offre pertinente, relance oubliée, réponse détectée)

### Sprint 6 — Application Mobile (PWA optimisée iPhone)
L'app doit être utilisable comme une vraie app native sur iPhone. On utilise la Progressive Web App (PWA) comme approche principale.

**Setup PWA :**
- [ ] Fichier `manifest.json` (name, short_name, icons, theme_color, background_color, display: "standalone", start_url)
- [ ] Icônes Apple Touch : 180x180, 152x152, 120x120 (PNG, fond plein, pas de transparence — Apple l'exige)
- [ ] Meta tags iOS dans le `<head>` du layout :
  - `<meta name="apple-mobile-web-app-capable" content="yes" />`
  - `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />`
  - `<meta name="apple-mobile-web-app-title" content="JobHunter" />`
  - `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />`
  - `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />`
- [ ] Splash screens iOS (pour l'écran de chargement à l'ouverture) : générer les 8+ tailles requises par Apple (iPhone SE → iPhone 16 Pro Max)
- [ ] Service Worker avec `next-pwa` ou `serwist` pour le caching offline
- [ ] Fichier `_document.tsx` ou metadata Next.js avec toutes les balises Apple

**UI responsive optimisée iPhone :**
- [ ] **Sidebar → Bottom navigation** sur mobile (barre de nav en bas comme les apps iOS natives)
- [ ] **Safe areas** : utiliser `env(safe-area-inset-top)`, `env(safe-area-inset-bottom)` pour le notch et la barre Home des iPhones
- [ ] **Touch targets** : tous les boutons et liens cliquables au minimum 44x44px (guideline Apple HIG)
- [ ] **Swipe gestures** : swipe gauche/droite sur les cartes d'offres pour actions rapides (bookmarker, ignorer)
- [ ] **Pull-to-refresh** : tirer vers le bas sur la liste d'offres pour relancer le scraping
- [ ] **Kanban mobile** : colonnes en swipe horizontal (une colonne visible à la fois) au lieu du layout desktop
- [ ] **Formulaires** : inputs avec `font-size: 16px` minimum (empêche le zoom auto iOS), types adaptés (email, tel, url)
- [ ] **Haptic feedback** : vibration légère au drag & drop du Kanban (via `navigator.vibrate` si supporté)
- [ ] **Dark mode** : respecter `prefers-color-scheme` du système iOS

**Design Liquid Glass (style iOS 26) :**
Apple a introduit le design "Liquid Glass" à la WWDC 2025 pour iOS 26, iPadOS 26 et macOS Tahoe 26. C'est un matériau translucide qui réfracte et reflète l'arrière-plan, avec des highlights spéculaires dynamiques. L'app JobHunter doit adopter ce style pour se sentir native sur iPhone.

Implémentation CSS/React :
- [ ] **Effet glassmorphism** sur les cartes, modals et la navigation :
  ```css
  .liquid-glass {
    background: rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(40px) saturate(180%);
    -webkit-backdrop-filter: blur(40px) saturate(180%);
    border: 0.5px solid rgba(255, 255, 255, 0.2);
    border-radius: 20px;
    box-shadow:
      inset 0 0.5px 0 rgba(255, 255, 255, 0.4),
      0 8px 32px rgba(0, 0, 0, 0.12);
  }
  /* Dark mode */
  .dark .liquid-glass {
    background: rgba(30, 30, 30, 0.45);
    border: 0.5px solid rgba(255, 255, 255, 0.08);
    box-shadow:
      inset 0 0.5px 0 rgba(255, 255, 255, 0.1),
      0 8px 32px rgba(0, 0, 0, 0.4);
  }
  ```
- [ ] **Bottom tab bar en Liquid Glass** : la barre de navigation en bas avec l'effet translucide, qui réfracte le contenu qui défile en dessous (comme iOS 26)
- [ ] **Tab bar shrink on scroll** : quand l'utilisateur scroll vers le bas, la tab bar se réduit pour laisser plus de place au contenu (comportement iOS 26 natif). Quand il scroll vers le haut, elle revient en taille normale.
- [ ] **Cartes d'offres en Liquid Glass** : chaque carte d'offre a un fond translucide avec un léger blur de l'arrière-plan
- [ ] **Modals et sheets en Liquid Glass** : les overlays et bottom sheets utilisent le même effet
- [ ] **Icônes avec reflets spéculaires** : léger highlight en haut des icônes de la navigation (simulé en CSS avec un gradient inset)
- [ ] **Librairie React recommandée** : utiliser le package npm `liquid-glass` (https://www.liquid-glass.pro/doc/react.html) OU recréer l'effet en CSS pur avec `backdrop-filter` + SVG filters pour la distorsion
- [ ] **Attention à la performance** : `backdrop-filter: blur()` est coûteux en GPU sur les anciens iPhones. Désactiver ou réduire le blur sur les appareils < iPhone 12 via `@media (prefers-reduced-motion)` ou détection du GPU
- [ ] **Attention à la lisibilité** : Apple a reçu des critiques sur la lisibilité du Liquid Glass. Toujours s'assurer que le texte a un contraste suffisant (ratio WCAG AA minimum 4.5:1). Utiliser un fond semi-opaque sous le texte si nécessaire

**Notifications push (iPhone) :**
- [ ] Demander la permission notification au premier lancement (`Notification.requestPermission()`)
- [ ] Push notifications via Service Worker pour : nouvelle offre pertinente, rappel de relance, réponse détectée
- [ ] IMPORTANT : sur iOS 16.4+, les PWA supportent les notifications push. Avant iOS 16.4, ce n'est pas possible.

**Performance mobile :**
- [ ] Lazy loading des images et des composants lourds (recharts, etc.)
- [ ] Pagination infinie (scroll infini au lieu de boutons page suivante)
- [ ] Cache offline des offres déjà vues (Service Worker)
- [ ] Skeleton loaders pendant le chargement (UX mobile)
- [ ] Limiter les animations CSS sur mobile (préférer `transform` et `opacity` pour le 60fps)

**Installation sur iPhone :**
- [ ] Bannière d'installation personnalisée ("Ajouter à l'écran d'accueil") avec les instructions pour Safari
- [ ] NOTE : sur iPhone, la PWA ne peut s'installer QUE via Safari (pas Chrome iOS). Ajouter une détection du navigateur et afficher les instructions adaptées.

**Tests à effectuer :**
- [ ] Tester sur Safari iOS (simulateur Xcode ou vrai iPhone)
- [ ] Tester l'installation sur l'écran d'accueil
- [ ] Tester le mode standalone (plein écran, sans barre Safari)
- [ ] Tester le notch / Dynamic Island (safe areas)
- [ ] Tester les notifications push (iOS 16.4+)
- [ ] Tester le mode offline (couper le réseau, vérifier le cache)

## 📊 Récapitulatif des sources (40+ jobboards)

### Priorité 1 — Sprint 1-2 (sources principales, 80% des offres)
1. France Travail ✅ (API officielle)
2. La Bonne Alternance 🔴 (API gratuite alternance)
3. 1jeune1solution 🔴 (gouvernemental)
4. Welcome to the Jungle (API GraphQL)
5. Indeed (scraping)
6. HelloWork (scraping)

### Priorité 2 — Sprint 3 (sources secondaires)
7. LinkedIn (via Clay — enrichissement)
8. APEC (API)
9. Glassdoor (scraping + avis)
10. Monster (scraping)
11. Jooble (API)
12. Meteojob (scraping)

### Priorité 3 — Sprint 4 (sites étudiants + spécialisés)
13. Cyberjobs.fr 🎯 (cyber FR)
14. WeLoveDevs (tech)
15. LesJeudis (IT)
16. ChooseYourBoss (candidature inversée)
17. YourJAM (startup)
18. DogFinance (finance/tech)
19. Place de l'Emploi Public (ANSSI, ministères)
20. Portails CCI (local)
21. JobTeaser (écoles)
22. L'Étudiant (alternance)
23. Studyrama Emploi (alternance)
24. Stage.fr (stages + alternance)
25. Capcampus (étudiants)
26. Myfuture (jeunes)
27. Walt Community (alternance)
28. Viadeo (réseau pro FR)

## ⚙️ Variables d'environnement requises

```env
# Supabase (supabase.com → projet → Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyXXX

# Prisma (Supabase → Settings → Database → Connection string)
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-eu-west-3.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.[ref]:[password]@aws-0-eu-west-3.pooler.supabase.com:5432/postgres

# France Travail (francetravail.io/data/api → créer une app)
FRANCE_TRAVAIL_CLIENT_ID=
FRANCE_TRAVAIL_CLIENT_SECRET=

# Claude API (Sprint 3)
ANTHROPIC_API_KEY=
```

## 🎨 Conventions de code

### Style général
- **TypeScript strict** partout. Pas de `any` sauf cas exceptionnel commenté.
- **Imports absolus** via `@/*` (mappé sur `./src/*`).
- **Composants** : fonctions nommées (`export default function PageName()`), pas de arrow functions pour les composants de page.
- **Server Components** par défaut. `"use client"` uniquement quand nécessaire (hooks, interactivité).
- **API Routes** : utiliser les Route Handlers Next.js (`export async function GET/POST`).

### Tailwind & UI
- **Dark mode obligatoire** (`class` strategy). Tester en dark ET light.
- **shadcn/ui** pour les composants de base. CSS variables définies dans `globals.css`.
- **Pas de styles inline** sauf cas ponctuel. Tout en Tailwind classes.
- **Couleurs** : utiliser les variables CSS (`text-foreground`, `bg-card`, `border-border`, etc.), jamais de couleurs hardcodées.
- **Responsive** : desktop-first pour le MVP (dashboard), mobile plus tard.

### Prisma
- **Ne jamais écrire de SQL brut**. Tout passe par Prisma Client.
- **Upsert** pour le scraping (éviter les doublons avec `source_sourceId`).
- **Les enums** sont définis dans le schema et générés par Prisma.
- Après modification du schema : `npx prisma db push` puis `npx prisma generate`.

### Scrapers
- Chaque scraper implémente l'interface `ScraperProvider` (voir `src/lib/scrapers/base.ts`).
- S'enregistre dans `src/lib/scrapers/registry.ts`.
- Retourne un `ScraperResult` avec les offres, le nombre total, les erreurs et la durée.
- **Rate limiting** : toujours respecter les limites de l'API/site (1 req/sec pour France Travail).
- **Dédoublonnage** intra-run via `Set<sourceId>`.

## 🐛 Problèmes connus / À fixer

1. **User temporaire** : La page offres utilise un `TEMP_USER_ID` hardcodé. Il faut créer un vrai user en BDD et intégrer Supabase Auth.
2. **Compilation** : Le projet n'a pas encore été compilé/testé. Il peut y avoir des erreurs d'import ou de types à corriger au premier `npm run dev`.
3. **geist font** : Le layout importe `geist/font/sans` — il faut peut-être installer le package `geist` (`npm install geist`).
4. **Dossiers vides** : Certains dossiers créés par le mkdir initial sont vides et peuvent contenir des artefacts de nommage. Nettoyer si nécessaire.
5. **Fichier `src/lib/scrapers/francetravail.ts`** : Un ancien fichier peut exister en doublon de `france-travail.ts`. Supprimer l'ancien si présent.

## 🏃 Commandes utiles

```bash
# Développement
npm run dev                    # Démarre le serveur de dev (localhost:3000)
npm run build                  # Build de production
npm run lint                   # Linting ESLint

# Base de données
npx prisma db push             # Applique le schéma sur Supabase
npx prisma generate            # Régénère le client Prisma
npx prisma studio              # Interface visuelle pour la BDD (localhost:5555)

# Debug
npx prisma db pull             # Récupère le schéma actuel de la BDD
```

## 💡 Critères de recherche par défaut

```json
{
  "keywords": [
    "alternance cybersécurité",
    "alternance réseaux systèmes",
    "alternance DevSecOps",
    "alternance SOC analyst",
    "alternance ingénieur sécurité",
    "alternance administrateur réseaux",
    "apprenti cybersécurité",
    "apprenti sécurité informatique"
  ],
  "locations": ["Paris", "Île-de-France", "Remote"],
  "contractTypes": ["ALTERNANCE", "APPRENTISSAGE"],
  "targetDiploma": "Master IRS option Cybersécurité"
}
```

## 📝 Notes pour Claude Code

- Ce projet est **personnel et urgent** — je cherche activement une alternance. La priorité est d'avoir un outil fonctionnel rapidement.
- Quand tu corriges des bugs, explique brièvement ce qui n'allait pas pour que j'apprenne.
- Si un scraper ne fonctionne pas à cause d'un blocage anti-bot, propose une alternative (API tierce, RSS, etc.).
- Le schéma Prisma est **finalisé**. Ne le modifie pas sauf si je le demande explicitement.
- Toujours tester que le dark mode fonctionne quand tu touches au CSS.
- Les messages d'interface sont en **français**. Le code (variables, commentaires techniques) est en **anglais**.
- J'ai des fichiers Excel avec des listes d'entreprises à importer — le module d'import CSV/Excel est prioritaire dans le Sprint 2.
