# JobHunter — Spécification Technique Complète

---

## 1. PRÉSENTATION DU PROJET

### 1.1 Contexte

**JobHunter** est un outil SaaS personnel développé par **Thierno BAH**, ingénieur systèmes, réseaux et cybersécurité basé à Paris. L'objectif est d'automatiser intégralement sa recherche d'alternance pour un **Master IRS (Ingénierie des Réseaux et Systèmes), option Cybersécurité**.

Thierno dispose d'un parcours solide : BTS SIO SISR, Licence Pro Cybersécurité & DevOps (Paris-Saclay), Mastère CARE (AFORP), avec des expériences en entreprise chez KISS, Openteam/Hôpital Franco-Britannique, Cortechs et W3TEL. Ses compétences couvrent l'administration réseau (DNS, DHCP, VLANs, VPN, firewalls pfsense/Fortinet), les systèmes (Active Directory, Exchange, SCCM), la virtualisation (Proxmox, VMware, Hyper-V, ESXi), la supervision (Zabbix, PRTG), la sécurité (Security Onion, Snort, Suricata, ELK), et la programmation (Python, PowerShell, Bash, JavaScript).

### 1.2 Objectif de l'outil

JobHunter doit permettre de :

1. **Récupérer automatiquement** des offres d'alternance depuis 28+ plateformes d'emploi (APIs officielles et scraping).
2. **Adapter automatiquement le CV** de Thierno pour chaque offre via l'API Claude d'Anthropic.
3. **Suivre visuellement** chaque candidature dans un tableau Kanban interactif (drag & drop).
4. **Enrichir automatiquement** les données des entreprises et contacts via des APIs OSINT (Pappers, Wappalyzer, Hunter.io).
5. **Importer en masse** des listes d'entreprises et contacts depuis des fichiers Excel/CSV existants.
6. **Générer par IA** des messages de candidature (cold DMs LinkedIn, emails de relance, lettres de motivation).
7. **Détecter automatiquement** les réponses par email (Gmail/Outlook) pour déplacer les cartes Kanban.
8. **Analyser les performances** de la recherche par plateforme avec des statistiques de ROI.
9. **Notifier** en temps réel des nouvelles offres pertinentes, relances à effectuer et réponses reçues.
10. **Présenter** un portfolio public pour les recruteurs.

---

## 2. STACK TECHNIQUE

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| **Framework** | Next.js 14 (App Router, TypeScript) | Fullstack (frontend + API Routes), SSR, performance |
| **Styling** | Tailwind CSS + shadcn/ui | Design system cohérent, dark mode natif |
| **Base de données** | Supabase (PostgreSQL managé) | Cloud gratuit, Auth intégrée, Storage pour les PDF |
| **ORM** | Prisma | Schéma typé, migrations, client auto-généré |
| **Authentification** | Supabase Auth | Magic link, OAuth (GitHub, Google) |
| **Intelligence Artificielle** | API Claude (Anthropic) | Adaptation CV, génération messages, analyse offres |
| **Drag & Drop** | dnd-kit | Kanban board interactif |
| **Graphiques** | recharts | Stats de ROI, funnels, graphiques temporels |
| **Import fichiers** | papaparse (CSV) + xlsx (Excel) | Import en masse d'entreprises et contacts |
| **Déploiement** | Vercel | CI/CD automatique, Edge Functions, Cron Jobs |

**Dark Mode obligatoire** sur toute l'application. Toutes les couleurs passent par des CSS variables définies dans `globals.css`.

---

## 3. ARCHITECTURE DU PROJET

### 3.1 Structure des fichiers

```
jobhunter/
├── CLAUDE.md                          # Brief complet pour Claude Code (370+ lignes)
├── ARCHITECTURE.md                    # Document d'architecture détaillé
├── prisma/
│   └── schema.prisma                  # Schéma BDD complet (14 modèles, 738 lignes)
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout (Geist fonts, ThemeProvider)
│   │   ├── page.tsx                   # Redirect → /dashboard
│   │   ├── globals.css                # Variables CSS light/dark + Tailwind
│   │   ├── (auth)/login/page.tsx      # Login Supabase (magic link / OAuth)
│   │   ├── api/
│   │   │   ├── scraper/route.ts       # POST: déclencher scraping / GET: scrapers disponibles
│   │   │   ├── offers/route.ts        # GET: lister offres avec filtres et pagination
│   │   │   └── auth/callback/         # Callback OAuth Supabase
│   │   └── dashboard/
│   │       ├── layout.tsx             # Layout dashboard avec Sidebar
│   │       ├── page.tsx               # Vue d'ensemble (6 stats cards)
│   │       └── offers/page.tsx        # Liste offres + bouton scraping + filtres
│   ├── components/
│   │   ├── ThemeProvider.tsx           # Context dark/light mode
│   │   ├── layout/
│   │   │   └── Sidebar.tsx            # Navigation principale (8 sections)
│   │   └── dashboard/
│   │       ├── OfferCard.tsx           # Carte individuelle d'une offre
│   │       └── ScraperControl.tsx      # Contrôle de lancement du scraping
│   ├── lib/
│   │   ├── prisma.ts                  # Singleton Prisma Client (Next.js compatible)
│   │   ├── supabase/
│   │   │   ├── client.ts             # Client Supabase côté navigateur
│   │   │   └── server.ts             # Client Supabase côté serveur
│   │   ├── scrapers/
│   │   │   ├── base.ts               # Interface ScraperProvider (contrat commun)
│   │   │   ├── france-travail.ts     # ✅ Implémenté — API officielle OAuth2
│   │   │   └── registry.ts           # Registre de tous les scrapers disponibles
│   │   └── utils.ts                   # Helpers (cn, formatDate, getSourceLabel, etc.)
│   └── middleware.ts                  # Protection des routes /dashboard (auth)
├── .env.example                       # Template des variables d'environnement
├── package.json                       # Dépendances (Next.js, Prisma, Tailwind, etc.)
├── tailwind.config.ts                 # Config Tailwind avec variables shadcn/ui
├── tsconfig.json                      # TypeScript strict, paths @/*
└── next.config.js                     # Config Next.js
```

### 3.2 Architecture technique

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │Dashboard │  │ Offres   │  │ Kanban   │  │Settings │ │
│  │Overview  │  │ Table    │  │ dnd-kit  │  │Import   │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘ │
│       │              │              │              │      │
│  ─────┴──────────────┴──────────────┴──────────────┴──── │
│                    API Routes (Next.js)                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │/api/     │  │/api/     │  │/api/cv/  │  │/api/    │ │
│  │scraper   │  │offers    │  │adapt     │  │import   │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘ │
└───────┼──────────────┼──────────────┼──────────────┼─────┘
        │              │              │              │
   ┌────▼────┐    ┌────▼────┐   ┌────▼────┐   ┌────▼────┐
   │Scrapers │    │ Prisma  │   │ Claude  │   │papaparse│
   │28+ sites│    │   ORM   │   │   API   │   │  xlsx   │
   └────┬────┘    └────┬────┘   └─────────┘   └─────────┘
        │              │
   ┌────▼────┐    ┌────▼────┐
   │France   │    │Supabase │
   │Travail  │    │PostgreSQL│
   │LBA, WTTJ│    │  + Auth │
   │Indeed...│    │+ Storage│
   └─────────┘    └─────────┘
```

---

## 4. SCHÉMA DE BASE DE DONNÉES

### 4.1 Vue d'ensemble — 14 modèles Prisma

```
┌──────────┐     ┌───────────┐     ┌──────────┐
│   User   │────<│  JobOffer  │────<│Application│
│          │     │(28+ sources│     │ (Kanban)  │
│          │     │ matchScore)│     │ cvVersion │
└────┬─────┘     └─────┬─────┘     └─────┬─────┘
     │                 │                  │
     │            ┌────▼────┐       ┌─────▼──────┐
     │            │ Company │       │ StatusHist. │
     │            │ (OSINT) │       │ (changelog) │
     │            └────┬────┘       └────────────┘
     │                 │
     │            ┌────▼────┐       ┌────────────┐
     │            │ Contact │       │Communication│
     │            │(Hunter) │       │(emails, DMs)│
     │            └─────────┘       └────────────┘
     │
     ├───< CvVersion (base + adaptés par IA)
     ├───< ScraperConfig + ScraperRun (logs scraping)
     ├───< ImportJob (imports CSV/Excel)
     ├───< AuditOsint (logs scans OSINT)
     ├───< EmailSyncLog (sync Gmail/Outlook)
     └───< Notification (alertes temps réel)
```

### 4.2 Détail de chaque modèle

**User** — Utilisateur authentifié via Supabase Auth.
- Champs : id (UUID), email (unique), fullName, avatarUrl.
- Relations : toutes les autres tables lui appartiennent.
- Table SQL : `users`.

**Company** — Entreprise enrichie par OSINT.
- Identité : name, domain, siret (unique), siren, industry, description, logoUrl, websiteUrl, linkedinUrl.
- OSINT : stackTech (String[]), sizeRange (enum MICRO/SMALL/MEDIUM/LARGE/ENTERPRISE), revenue, foundedYear, headquarters, locations (String[]).
- Actus & Réputation : recentNews (texte IA), newsUpdatedAt, glassdoorRating (1-5), glassdoorUrl, socialLinks (JSON).
- Notes : notes, interestScore (0-100), tags (String[]).
- Métadonnées OSINT : osintEnrichedAt, osintSources (String[]).
- Table SQL : `companies`.

**Contact** — Personne liée à une entreprise, enrichie par Hunter.io.
- Identité : firstName, lastName, jobTitle, department.
- Coordonnées : email, emailVerified (booléen Hunter.io), phone, linkedinUrl, githubUrl.
- OSINT & Notes : osintNotes, tags, notes.
- Interactions : lastContactedAt, contactMethod.
- Table SQL : `contacts`.

**JobOffer** — Offre d'emploi scrapée depuis l'une des 28+ plateformes.
- Infos : title, companyName (dénormalisé), description, location, remotePolicy (ONSITE/HYBRID/FULL_REMOTE), url, contractType, salaryMin, salaryMax, startDate, duration.
- Source & Déduplication : source (enum 31 valeurs), sourceId, sourceUrl. Contrainte unique sur `(source, sourceId)`.
- Analyse IA : matchScore (0-100), extractedSkills (String[]), extractedKeywords (String[]), aiSummary, aiAnalyzedAt.
- Statut : status (NEW/REVIEWED/BOOKMARKED/APPLIED/SKIPPED/EXPIRED), isBookmarked.
- Dates : publishedAt, scrapedAt, expiresAt.
- Table SQL : `job_offers`.

**Application** — Candidature avec statut Kanban.
- Liens : userId, offerId (unique), companyId, contactId.
- Kanban : status (11 statuts : TO_APPLY, APPLIED, FOLLOW_UP, INTERVIEW_SCHEDULED, INTERVIEW_DONE, TECHNICAL_TEST, OFFER_RECEIVED, ACCEPTED, REJECTED, NO_RESPONSE, WITHDRAWN), kanbanOrder (pour le drag & drop).
- CV & Documents : cvVersionId (→ CvVersion), coverLetter (texte).
- Suivi : appliedAt, appliedVia, followUpAt, lastFollowUpAt, followUpCount, interviewAt, responseAt, rejectionReason.
- Notes & Scoring : notes, excitement (1-5 intérêt perso), salary (discuté/proposé).
- Table SQL : `applications`.

**ApplicationStatusHistory** — Historique de chaque changement de statut Kanban.
- Champs : applicationId, fromStatus, toStatus, trigger (MANUAL / EMAIL_SYNC / AUTOMATION / AI_SUGGESTION), metadata (JSON).
- Utilité : analytics, audit trail, et alimentation par l'auto-kanban.
- Table SQL : `application_status_history`.

**Communication** — Tous les échanges (emails, DMs LinkedIn, appels).
- Champs : applicationId, type (EMAIL/LINKEDIN_DM/LINKEDIN_INMAIL/PHONE_CALL/OTHER), direction (OUTBOUND/INBOUND), subject, body, recipient, sentAt, receivedAt.
- IA : aiGenerated (booléen), aiModel (ex: "claude-sonnet-4-20250514").
- Sync email : externalId (unique, Gmail/Outlook message ID), threadId.
- Table SQL : `communications`.

**CvVersion** — Versions du CV (base + adaptées par IA).
- Champs : userId, label ("Base", "Adapté - Thales Cyber"), isBase (booléen), data (JSON structuré complet), pdfUrl (Supabase Storage).
- Adaptation IA : adaptedForOfferId, adaptedForTitle, aiChanges (JSON résumé des modifications), aiPromptUsed.
- Table SQL : `cv_versions`.

**AuditOsint** — Logs de chaque appel API OSINT.
- Champs : userId, companyId, provider (PAPPERS/SIRENE/WAPPALYZER/HUNTER_IO/BUILTWITH/SHODAN/LINKEDIN_SCRAPER/CUSTOM), action, query, status (PENDING/RUNNING/SUCCESS/FAILED/RATE_LIMITED).
- Résultats : responseData (JSON brut), resultSummary, creditsUsed.
- Table SQL : `audit_osint`.

**ScraperConfig** — Configuration de critères de scraping.
- Champs : userId, name, keywords (String[]), locations (String[]), sources (JobSource[]), contractTypes (ContractType[]), remotePolicy.
- Planification : isActive, cronSchedule (défaut : "0 8 * * 1-5" = Lun-Ven 8h), lastRunAt.
- Table SQL : `scraper_configs`.

**ScraperRun** — Historique de chaque exécution de scraping.
- Champs : userId, configId, status (RUNNING/SUCCESS/PARTIAL/FAILED), source, offersFound, offersNew, offersDuplicate, offersError.
- Durée : startedAt, completedAt, durationMs, errorLog.
- Table SQL : `scraper_runs`.

**ImportJob** — Imports de fichiers CSV/Excel.
- Champs : userId, fileName, fileUrl (Supabase Storage), fileType (CSV/XLSX/XLS/TSV), targetTable (COMPANIES/CONTACTS/OFFERS).
- Résultats : status (PENDING/PROCESSING/SUCCESS/PARTIAL/FAILED), totalRows, importedRows, skippedRows, errorRows, errorDetails (JSON).
- Mapping : columnMapping (JSON, ex: {"Nom": "name", "Email": "email"}).
- Table SQL : `import_jobs`.

**EmailSyncLog** — Logs de synchronisation Gmail/Outlook pour l'auto-Kanban.
- Champs : userId, provider (GMAIL/OUTLOOK), syncType, status (RUNNING/SUCCESS/FAILED).
- Résultats : emailsScanned, emailsMatched, statusesUpdated.
- Table SQL : `email_sync_logs`.

**Notification** — Système d'alertes en temps réel.
- Champs : userId, type (8 types), title, message, actionUrl, offerId, applicationId.
- Statut : isRead, readAt.
- Types : NEW_OFFER_HIGH_MATCH, FOLLOW_UP_DUE, FOLLOW_UP_OVERDUE, APPLICATION_RESPONSE, SCRAPER_COMPLETED, OFFER_EXPIRING, INTERVIEW_REMINDER, OSINT_COMPLETED.
- Table SQL : `notifications`.

---

## 5. INVENTAIRE DES 28+ SOURCES D'OFFRES

### 5.1 Généralistes (20 sources)

| # | Source | Méthode | Difficulté | Sprint | Notes |
|---|--------|---------|------------|--------|-------|
| 1 | **France Travail** | API officielle OAuth2 | Facile | 1 ✅ | Implémenté. Scope `api_offresdemploiv2`. Rate limit 1 req/s. |
| 2 | **La Bonne Alternance** | API gratuite | Facile | 2 | API gouvernementale spécialisée alternance. PRIORITAIRE. |
| 3 | **1jeune1solution** | Scraping ou API | Moyenne | 2 | Gouvernemental. Partage des données avec LBA/FT. |
| 4 | **Welcome to the Jungle** | API GraphQL interne | Moyenne | 2 | Offres tech/startup de qualité. |
| 5 | **Indeed** | Scraping HTML (Cheerio) | Moyenne | 2 | Pas d'API publique. Rate limiting + rotation user-agent. |
| 6 | **HelloWork** | Scraping HTML (Cheerio) | Facile | 2 | HTML relativement simple. |
| 7 | **LinkedIn** | **Clay** (enrichissement) ou RapidAPI | Moyenne | 4 | Clay scrape LinkedIn légalement (profils, posts, emails, entreprises). 150+ sources. Plan gratuit dispo. |
| 8 | **APEC** | API existante | Moyenne | 3 | Offres cadre/master. Inscription requise. |
| 9 | **Glassdoor** | Scraping | Moyenne | 3 | Avis + offres. Enrichissement Company. |
| 10 | **Monster** | Scraping | Moyenne | 3 | Agrégateur, doublons avec Indeed. |
| 11 | **Jooble** | API disponible | Facile | 3 | Méta-moteur d'offres. |
| 12 | **Meteojob** | Scraping | Moyenne | 3 | Offres variées. |
| 13 | **JobTeaser** | Scraping | Moyenne | 4 | Plateforme écoles/universités. |
| 14 | **L'Étudiant** | Scraping | Facile | 4 | Section alternance fournie. |
| 15 | **Studyrama Emploi** | Scraping | Facile | 4 | Alternance + stage. |
| 16 | **Stage.fr** | Scraping | Facile | 4 | Stages + alternance. |
| 17 | **Capcampus** | Scraping | Facile | 4 | Jobs étudiants + alternance. |
| 18 | **Myfuture** | Scraping | Facile | 4 | Offres alternance jeunes. |
| 19 | **Walt Community** | Scraping | Facile | 4 | Communauté alternance. |
| 20 | **Viadeo** | Scraping | Facile | 4 | Réseau pro français. |

### 5.2 Spécialisées Tech/Cyber (8 sources)

| # | Source | Méthode | Difficulté | Sprint | Notes |
|---|--------|---------|------------|--------|-------|
| 21 | **Cyberjobs.fr** | Scraping | Facile | 4 | LE site spécialisé cybersécurité FR. Prioritaire. |
| 22 | **WeLoveDevs** | API ou scraping | Facile | 4 | Offres dev/tech, alternance incluse. |
| 23 | **LesJeudis** | Scraping | Facile | 4 | Offres IT/digital. |
| 24 | **ChooseYourBoss** | Scraping | Moyenne | 4 | Candidature inversée tech. |
| 25 | **YourJAM** | Scraping | Moyenne | 4 | Offres tech/startup. |
| 26 | **DogFinance** | Scraping | Moyenne | 4 | Finance/tech. |
| 27 | **Place de l'Emploi Public** | Scraping ou API | Moyenne | 4 | Collectivités/ministères (ANSSI, DGSI). Très pertinent cyber. |
| 28 | **Portails CCI** | Scraping | Moyenne | 4 | Chambres de commerce, offres locales. |

### 5.3 Autres modes d'entrée

| Source | Méthode | Sprint |
|--------|---------|--------|
| **Manuel** | Ajout à la main dans l'UI | 1 |
| **Import CSV/Excel** | Upload fichier + mapping colonnes | 2 |
| **Extension Chrome** | Capture depuis n'importe quel site web | 5 |

---

## 6. FONCTIONNALITÉS DÉTAILLÉES

### 6.1 Scraping & Sourcing d'offres

Le système de scraping repose sur une interface commune `ScraperProvider` que chaque source implémente. Chaque scraper retourne un `ScraperResult` normalisé contenant les offres, le nombre total, les erreurs et la durée d'exécution. Les offres sont sauvegardées en BDD avec un `upsert` sur la contrainte unique `(source, sourceId)` pour éviter les doublons.

Fonctionnalités incluses :
- Dédoublonnage intra-run (Set de sourceId) et cross-plateforme (matching titre + entreprise + lieu).
- Score de pertinence automatique (matchScore 0-100) basé sur le matching entre les compétences de l'offre et le profil de Thierno.
- Rate limiting respecté par scraper (1 req/s pour France Travail).
- Logs de chaque run (ScraperRun) avec métriques : offres trouvées, nouvelles, doublons, erreurs, durée.
- Configuration personnalisable (ScraperConfig) avec mots-clés, lieux, sources, types de contrat.
- Planification automatique via cron (Vercel Cron, défaut Lun-Ven 8h).

### 6.2 Import CSV/Excel

Thierno possède des fichiers Excel avec des listes d'entreprises et contacts. Le module d'import permet :
- Upload de fichiers CSV, XLSX, XLS, TSV.
- Interface de mapping de colonnes (le fichier peut avoir des noms de colonnes différents du schéma BDD).
- Import vers 3 cibles : Companies, Contacts, ou Offers.
- Rapport d'erreurs détaillé : lignes importées, ignorées, en erreur avec explication.
- Stockage du fichier original dans Supabase Storage.

Librairies : `papaparse` pour CSV, `xlsx` pour Excel.

### 6.3 Module OSINT automatisé

Dès qu'une entreprise ou un contact est ajouté (manuellement, par scraping ou par import), le système peut s'enrichir automatiquement via des APIs tierces :

**Enrichissement Company** :
- **Clay** : Plateforme d'enrichissement de données (150+ sources). Scrape LinkedIn légalement via leur infrastructure. Récupère la stack tech, le funding, la taille, les employés, les posts récents. Waterfall enrichment : teste automatiquement plusieurs providers jusqu'à trouver la donnée.
- **Pappers / Sirene** : SIRET, SIREN, chiffre d'affaires, effectifs, date de création, dirigeants, adresse siège.
- **Wappalyzer** : Stack technique du site web (AWS, React, Docker, Fortinet, etc.).
- **Glassdoor** : Note employeur (1-5), URL page Glassdoor.
- **Actus récentes** : Résumé IA (Claude) des dernières news (levées de fonds, recrutements, projets cyber).

**Enrichissement Contact** :
- **Clay** : Profil LinkedIn complet (job title, entreprise, posts récents), email professionnel vérifié, données entreprise associée. C'est la solution principale pour LinkedIn (évite le scraping direct et les risques de ban).
- **Hunter.io** : Vérification email, email professionnel trouvé, rôle exact.
- **LinkedIn via Clay** : URL profil, poste actuel, activité récente.
- **GitHub** : URL profil, activité tech.

Chaque appel API est loggé dans `AuditOsint` avec le provider, le statut, les crédits consommés et la réponse brute. Cela permet de maîtriser les coûts (certaines APIs sont payantes).

### 6.4 Dashboard Kanban interactif

Le suivi des candidatures se fait via un tableau Kanban avec drag & drop (librairie `dnd-kit`).

**11 colonnes/statuts** :
1. À postuler (TO_APPLY)
2. Postulé (APPLIED)
3. Relance (FOLLOW_UP)
4. Entretien planifié (INTERVIEW_SCHEDULED)
5. Entretien passé (INTERVIEW_DONE)
6. Test technique (TECHNICAL_TEST)
7. Offre reçue (OFFER_RECEIVED)
8. Accepté (ACCEPTED)
9. Refusé (REJECTED)
10. Sans réponse (NO_RESPONSE)
11. Retiré (WITHDRAWN)

Chaque carte affiche : titre du poste, nom de l'entreprise, source, date de candidature, prochaine relance, score de pertinence, niveau d'intérêt personnel (1-5).

Le champ `kanbanOrder` (entier) gère l'ordre des cartes dans chaque colonne.

Chaque mouvement de carte est loggé dans `ApplicationStatusHistory` avec le trigger (MANUAL = drag & drop, EMAIL_SYNC = détecté par Gmail API, AUTOMATION = règle auto, AI_SUGGESTION = suggéré par Claude).

### 6.5 Intelligence Artificielle (Claude API)

**Adaptation automatique du CV** :
1. L'utilisateur sélectionne une offre.
2. Claude analyse la description de l'offre → extrait les mots-clés et compétences demandées.
3. Claude compare avec le CV de base (stocké en JSON structuré dans CvVersion).
4. Claude réorganise les expériences, met en avant les compétences pertinentes, adapte l'accroche professionnelle.
5. Le CV adapté est sauvegardé comme nouvelle CvVersion avec les changements documentés (`aiChanges`).
6. Un PDF est généré et stocké dans Supabase Storage.
7. Quand Thierno postule, la CvVersion utilisée est liée à l'Application (`cvVersionId`).

**Génération de messages** :
- Cold DMs LinkedIn : personnalisés selon l'offre, l'entreprise et le contact.
- Emails de relance : contextuels, tenant compte de l'historique de la candidature (date de candidature, nombre de relances déjà effectuées).
- Lettres de motivation : adaptées à l'offre et enrichies par les données OSINT de l'entreprise.
- Tous les messages générés sont stockés dans `Communication` avec `aiGenerated = true`.

**Anti-Crash** :
- Vérification de cohérence avant envoi : bon nom d'entreprise, bon intitulé de poste, pas de placeholder oublié (ex: "[NOM_ENTREPRISE]").

**Analyse d'offres** :
- Résumé IA de chaque offre en 3 lignes (stocké dans `aiSummary`).
- Extraction automatique des compétences demandées (`extractedSkills`).
- Identification des red flags (offre trop vague, salaire anormalement bas, etc.).

**Actus récentes entreprise** :
- Claude résume les dernières news de l'entreprise (levées de fonds, recrutements, projets cyber) pour enrichir la candidature.

### 6.6 Auto-Kanban (Gmail/Outlook)

Le système lit les emails de Thierno via les APIs Gmail ou Microsoft Graph pour détecter automatiquement les réponses des entreprises :
- Email de refus → carte déplacée en "Refusé".
- Email d'invitation à un entretien → carte déplacée en "Entretien planifié".
- Email de confirmation → carte déplacée en "Offre reçue".

Chaque synchronisation est loggée dans `EmailSyncLog` (emails scannés, matchés, statuts mis à jour). Le changement de statut Kanban est tracé dans `ApplicationStatusHistory` avec le trigger `EMAIL_SYNC`.

### 6.7 Système de notifications

8 types de notifications :
1. **NEW_OFFER_HIGH_MATCH** : Nouvelle offre avec un score de pertinence > 80%.
2. **FOLLOW_UP_DUE** : Relance à effectuer (J+7 après candidature).
3. **FOLLOW_UP_OVERDUE** : Relance en retard (délai dépassé).
4. **APPLICATION_RESPONSE** : Réponse détectée via la synchronisation email.
5. **SCRAPER_COMPLETED** : Run de scraping terminé (X nouvelles offres).
6. **OFFER_EXPIRING** : Offre qui va expirer dans les prochains jours.
7. **INTERVIEW_REMINDER** : Rappel d'entretien (J-1).
8. **OSINT_COMPLETED** : Enrichissement OSINT terminé pour une entreprise.

### 6.8 Tracker de ROI

Statistiques avec `recharts` :
- Taux de réponse par plateforme (quel jobboard donne le plus de réponses).
- Temps moyen de réponse par entreprise/plateforme.
- Funnel de conversion : Offres → Candidatures → Entretiens → Offres reçues.
- Évolution dans le temps (nombre de candidatures par semaine, taux de réponse mensuel).
- Score moyen des offres trouvées par source.

### 6.9 Extension Chrome (Sprint 5)

- Capture d'offres depuis n'importe quel site web (bouton dans la barre d'outils).
- Form-Filler pour les formulaires type Workday/Taleo (remplissage automatique des champs récurrents).
- Injection directe dans la BDD JobHunter.
- Source identifiée comme `CHROME_EXTENSION` dans l'enum.

### 6.10 Portfolio public (Sprint 5)

Page publique intégrée à l'application pour se présenter aux recruteurs : parcours, compétences, projets clés, certifications. URL partageable.

---

## 7. ÉTAT ACTUEL DU PROJET (ce qui est codé)

### 7.1 Fichiers livrés (Sprint 1)

| Fichier | Description | Statut |
|---------|-------------|--------|
| `prisma/schema.prisma` | Schéma complet 14 modèles, 738 lignes | ✅ Complet |
| `src/lib/scrapers/france-travail.ts` | Scraper France Travail API OAuth2 | ✅ Complet |
| `src/lib/scrapers/base.ts` | Interface ScraperProvider | ✅ Complet |
| `src/lib/scrapers/registry.ts` | Registre des scrapers | ✅ Complet |
| `src/lib/supabase/client.ts` | Client Supabase navigateur | ✅ Complet |
| `src/lib/supabase/server.ts` | Client Supabase serveur | ✅ Complet |
| `src/lib/prisma.ts` | Singleton Prisma | ✅ Complet |
| `src/lib/utils.ts` | Helpers (28 sources avec labels et couleurs) | ✅ Complet |
| `src/middleware.ts` | Auth middleware | ✅ Complet |
| `src/app/api/scraper/route.ts` | API scraping (POST + GET) | ✅ Complet |
| `src/app/api/offers/route.ts` | API offres (GET avec filtres) | ✅ Complet |
| `src/app/dashboard/page.tsx` | Dashboard overview (6 stats) | ✅ Complet |
| `src/app/dashboard/offers/page.tsx` | Page offres (table, filtres, scraping) | ✅ Complet |
| `src/app/dashboard/layout.tsx` | Layout avec Sidebar | ✅ Complet |
| `src/components/layout/Sidebar.tsx` | Navigation 8 sections | ✅ Complet |
| `src/components/ThemeProvider.tsx` | Dark/light mode | ✅ Complet |
| `src/app/globals.css` | CSS variables light/dark | ✅ Complet |
| Config files | package.json, tsconfig, tailwind, next.config, .env.example | ✅ Complet |
| `CLAUDE.md` | Brief pour Claude Code (370+ lignes) | ✅ Complet |

### 7.2 Ce qui reste à valider (Sprint 1)

- Vérifier la compilation (`npm run dev`).
- Setup Supabase (créer projet, remplir .env.local).
- `npx prisma db push` (créer les 14 tables).
- Tester le scraping France Travail end-to-end.
- Créer un User de test en BDD.

---

## 8. ROADMAP DE PRODUCTION — PLAN DÉTAILLÉ

### Sprint 1 — Fondations (EN COURS)

**Objectif** : Avoir un outil fonctionnel qui scrape des offres France Travail et les affiche dans un dashboard.

**Livrables** :
- Projet Next.js configuré (TypeScript, Tailwind, shadcn/ui, dark mode).
- Auth Supabase (login magic link / OAuth, middleware protection).
- Schéma Prisma complet (14 modèles) déployé sur Supabase.
- Scraper France Travail opérationnel (API OAuth2, filtres alternance + IDF).
- Dashboard avec stats cards et page offres (recherche, filtres, pagination).
- CLAUDE.md pour Claude Code.

**Actions restantes** : compiler, tester, debugger avec Claude Code.

---

### Sprint 2 — Scraping ciblé + IA Messages + Postuler rapidement

**Objectif** : Avoir des offres de 3 sources + pouvoir postuler avec des messages générés par IA. C'est le sprint le plus important — à la fin, Thierno peut envoyer 10+ candidatures/jour.

**Livrables** :
1. **Scraper La Bonne Alternance** — API gratuite gouvernementale, spécialisée alternance. PRIORITÉ MAX.
2. **Scraper Welcome to the Jungle** — API GraphQL interne. Offres tech/startup.
3. **Scraper Indeed** — Parsing HTML via Cheerio. Rotation user-agent.
4. **Module import CSV/Excel** — Upload, mapping de colonnes, import vers Companies/Contacts/Offers. Librairies : `papaparse` + `xlsx`.
5. **Score de pertinence** — Matching mots-clés profil vs offre → score 0-100.
6. **Dédoublonnage cross-plateforme** — Détection des doublons par titre + entreprise + lieu.
7. **Intégration API Claude** — Client `claude-sonnet-4-20250514`, prompts structurés.
8. **Génération de cold DMs LinkedIn** — Personnalisés par offre/contact/entreprise.
9. **Génération d'emails de relance** — Historique de la candidature pris en compte.
10. **Génération de lettres de motivation** — Contextuelles selon l'offre et l'entreprise.
11. **Bouton "Postuler en 1 clic"** — Sur chaque offre : panneau avec CV, message prêt à copier, lien direct. Workflow : clic → message copié → lien ouvert → postulé.
12. **Anti-Crash** — Vérification de cohérence (nom entreprise, poste) avant envoi.

**Variables d'environnement à ajouter** : `LA_BONNE_ALTERNANCE_CALLER`, `ANTHROPIC_API_KEY`.

---

### Sprint 3 — Kanban + Tracking + Relances

**Objectif** : Suivre visuellement toutes les candidatures et ne rien oublier.

**Livrables** :
1. **Kanban drag & drop** — Board interactif avec `dnd-kit`. 5 colonnes affichées (À postuler, Postulé, Relance, Entretien, Terminé). Les 11 statuts restent dans l'enum, accessibles via menu déroulant dans la carte.
2. **Historique des statuts** — `ApplicationStatusHistory` avec 4 types de trigger.
3. **Système de relances** — Dates automatiques (J+7, J+14), notifications visuelles, compteur.
4. **Stats et ROI** — Graphiques `recharts` : taux de réponse par plateforme, funnel, évolution temporelle.
5. **Système de notifications** — Alertes pour nouvelles offres score > 80%, relance à faire, réponse reçue.
6. **Cron jobs** — Scraping automatique planifié via Vercel Cron (Lun-Ven 8h).

---

### Sprint 4 — Scrapers étendus + CV IA avancé

**Objectif** : Maximiser les sources d'offres et peaufiner l'adaptation du CV.

**Livrables** :
1. **Adaptation automatique du CV** — JSON structuré → modifications IA → génération PDF → stockage Supabase Storage. Versioning complet.
2. **Analyse automatique d'offres** — Résumé IA, extraction compétences, red flags.
3. **Actus récentes entreprise** — Claude résume les dernières news pour enrichir la candidature.
4. **Scrapers prioritaires restants** — HelloWork (Cheerio), Cyberjobs.fr (cyber FR), 1jeune1solution (vérifier si couvert par LBA+FT).
5. **Scrapers secondaires** — LinkedIn (via **Clay** enrichissement), APEC, Glassdoor (avis entreprises), Monster, Jooble, Meteojob.
6. **Scrapers sites étudiants** — JobTeaser, L'Étudiant, Studyrama, Stage.fr, Capcampus, Myfuture, Walt, Viadeo.
7. **Scrapers tech/cyber** — WeLoveDevs, LesJeudis, ChooseYourBoss, YourJAM, DogFinance, Place de l'Emploi Public, CCI.
8. **NOTE IMPORTANTE** : Coder les scrapers au fur et à mesure. Les 5-6 plus rentables d'abord. Le reste est du bonus — utiliser l'import CSV ou l'extension Chrome si un scraper est trop galère à maintenir (loi de Pareto : 20% des sources = 80% des offres).

---

### Sprint 5 — OSINT + Automatisations avancées

**Objectif** : Enrichissement automatique des données et automatisations poussées.

**Livrables** :
1. **Module OSINT entreprise** — Clay (enrichissement LinkedIn + 150 sources), Pappers (SIRET, CA, effectifs), Wappalyzer (stack tech), Societeinfo. Trigger automatique à l'ajout d'une entreprise.
2. **Enrichissement contacts** — Clay (profil LinkedIn, email, poste), Hunter.io (email vérifié), GitHub.
3. **Auto-Kanban Gmail/Outlook** — Gmail API / Microsoft Graph → détection réponses → déplacement carte automatique.
4. **Extension Chrome** — Capture d'offres + form-filler Workday/Taleo.
5. **Portfolio public** — Page partageable : parcours, compétences, projets.
6. **Notifications push** — Email ou notification navigateur pour les alertes critiques.

**Variables d'environnement à ajouter** : `CLAY_API_KEY`, `HUNTER_IO_API_KEY`, `PAPPERS_API_KEY`, `RAPIDAPI_KEY`.

---

### Sprint 6 — Application Mobile (PWA optimisée iPhone)

**Objectif** : Rendre JobHunter utilisable comme une vraie application native sur iPhone, installable depuis Safari sur l'écran d'accueil.

**Approche technique** : Progressive Web App (PWA). L'app web existante est transformée en PWA avec des optimisations spécifiques iOS/iPhone. Pas de React Native, pas de publication App Store.

**Livrables** :

1. **Configuration PWA** :
   - Fichier `manifest.json` complet (name, icons, theme_color, display: "standalone").
   - Icônes Apple Touch (180x180, 152x152, 120x120) au format PNG sans transparence.
   - Meta tags Apple dans le layout : `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style: black-translucent`, `viewport-fit=cover`.
   - Splash screens iOS pour toutes les tailles d'iPhone (SE → 16 Pro Max).
   - Service Worker via `next-pwa` ou `serwist` pour le caching offline.

2. **UI responsive optimisée iPhone** :
   - Sidebar → bottom navigation sur mobile (barre d'onglets en bas, style iOS natif).
   - Safe areas iOS (notch, Dynamic Island, barre Home) via `env(safe-area-inset-*)`.
   - Touch targets minimum 44x44px (Apple HIG).
   - Swipe gestures sur les cartes d'offres (gauche = ignorer, droite = bookmarker).
   - Pull-to-refresh sur la liste d'offres.
   - Kanban mobile : colonnes en swipe horizontal (une colonne visible à la fois).
   - Inputs `font-size: 16px` minimum (empêche le zoom auto iOS).
   - Dark mode synchronisé avec le réglage système iOS.

3. **Design Liquid Glass (style iOS 26)** :
   Apple a introduit le design "Liquid Glass" à la WWDC 2025 pour iOS 26. C'est un matériau translucide qui réfracte et reflète l'arrière-plan avec des highlights spéculaires dynamiques. JobHunter adopte ce style pour se sentir natif sur iPhone.
   - Effet glassmorphism via CSS : `backdrop-filter: blur(40px) saturate(180%)`, fond semi-transparent `rgba(255,255,255,0.12)`, bordures fines `rgba(255,255,255,0.2)`, box-shadow inset pour le highlight spéculaire.
   - Bottom tab bar en Liquid Glass : navigation translucide qui réfracte le contenu en dessous.
   - Tab bar shrink on scroll : la tab bar se réduit quand l'utilisateur scroll vers le bas (comportement iOS 26 natif), et revient en taille normale au scroll up.
   - Cartes d'offres et modals en Liquid Glass : fond translucide avec blur de l'arrière-plan.
   - Icônes avec reflets spéculaires (gradient inset CSS).
   - Librairie React disponible : `liquid-glass` (npm) ou CSS pur avec `backdrop-filter` + SVG filters.
   - Attention performance : `backdrop-filter: blur()` est coûteux en GPU. Réduire sur anciens iPhones via `@media (prefers-reduced-motion)`.
   - Attention lisibilité : contraste WCAG AA minimum 4.5:1. Fond semi-opaque sous le texte si nécessaire.

4. **Notifications push iPhone** :
   - Web Push Notifications (iOS 16.4+ pour les PWA).
   - Types : nouvelle offre pertinente, rappel de relance, réponse détectée.

5. **Performance mobile** :
   - Lazy loading des composants lourds.
   - Scroll infini au lieu de la pagination.
   - Cache offline des offres consultées.
   - Skeleton loaders, animations optimisées 60fps.

6. **Contrainte iPhone** : La PWA ne peut s'installer QUE via Safari (pas Chrome iOS). Détection navigateur + instructions adaptées.

---

## 9. CRITÈRES DE RECHERCHE PAR DÉFAUT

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

---

## 10. VARIABLES D'ENVIRONNEMENT

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx

# Prisma (Supabase PostgreSQL)
DATABASE_URL=postgresql://postgres.[ref]:[pwd]@aws-0-eu-west-3.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.[ref]:[pwd]@aws-0-eu-west-3.pooler.supabase.com:5432/postgres

# France Travail API (Sprint 1)
FRANCE_TRAVAIL_CLIENT_ID=
FRANCE_TRAVAIL_CLIENT_SECRET=

# La Bonne Alternance (Sprint 2)
LA_BONNE_ALTERNANCE_CALLER=jobhunter

# Claude API (Sprint 3)
ANTHROPIC_API_KEY=

# OSINT (Sprint 5)
# HUNTER_IO_API_KEY=
# PAPPERS_API_KEY=
# RAPIDAPI_KEY=
# APEC_API_KEY=
```

---

## 11. CONVENTIONS DE CODE

- **TypeScript strict** partout. Pas de `any` sauf cas exceptionnel commenté.
- **Imports absolus** via `@/*` (mappé sur `./src/*`).
- **Server Components** par défaut. `"use client"` uniquement quand nécessaire.
- **API Routes** : Route Handlers Next.js (`export async function GET/POST`).
- **Dark mode obligatoire**. CSS variables pour toutes les couleurs.
- **shadcn/ui** pour les composants de base.
- **Prisma** pour toutes les requêtes BDD. Jamais de SQL brut.
- **Upsert** pour le scraping (contrainte unique `source_sourceId`).
- **Messages d'interface en français**. Code (variables, commentaires techniques) en anglais.
- Après modification du schema Prisma : `npx prisma db push` puis `npx prisma generate`.

---

## 12. COMMANDES UTILES

```bash
npm run dev                # Serveur de dev (localhost:3000)
npm run build              # Build de production
npm run lint               # Linting ESLint
npx prisma db push         # Appliquer le schéma sur Supabase
npx prisma generate        # Régénérer le client Prisma
npx prisma studio          # Interface visuelle BDD (localhost:5555)
```
