// ============================================================================
// Scraper France Travail — API Officielle
// ============================================================================
// Documentation : https://francetravail.io/data/api/offres-emploi
// Auth : OAuth2 client_credentials
// Rate limit : 1 requête/seconde
// ============================================================================

import type {
  ScraperProvider,
  ScraperConfig,
  ScraperResult,
  ScrapedOffer,
} from "./base";

// --- Auth Token Cache ---
let cachedToken: string | null = null;
let tokenExpiresAt = 0;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const clientId = process.env.FRANCE_TRAVAIL_CLIENT_ID;
  const clientSecret = process.env.FRANCE_TRAVAIL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "FRANCE_TRAVAIL_CLIENT_ID et FRANCE_TRAVAIL_CLIENT_SECRET requis dans .env.local"
    );
  }

  const response = await fetch(
    "https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=/partenaire",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
        scope: "api_offresdemploiv2 o2dsoffre",
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`France Travail auth failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;
  return cachedToken!;
}

// --- Mapping types de contrat ---
const CONTRACT_MAP: Record<string, string> = {
  CDD: "CDD", CDI: "CDI", MIS: "INTERIM", SAI: "CDD",
  LIB: "FREELANCE", CCE: "ALTERNANCE", DDI: "CDD",
  DIN: "INTERIM", TTI: "INTERIM",
};

// --- Mapping localisation → codes France Travail ---
const REGION_MAP: Record<string, string> = {
  "île-de-france": "11", "ile-de-france": "11", idf: "11",
};
const DEPT_MAP: Record<string, string> = {
  paris: "75", "hauts-de-seine": "92", "seine-saint-denis": "93",
  "val-de-marne": "94", yvelines: "78", essonne: "91",
  "val-d'oise": "95", "seine-et-marne": "77",
};

interface FTOffer {
  id: string;
  intitule: string;
  description: string;
  dateCreation: string;
  lieuTravail: { libelle: string; codePostal?: string };
  entreprise: { nom?: string; url?: string };
  typeContrat: string;
  natureContrat?: string;
  salaire?: { libelle?: string };
  dureeTravailLibelle?: string;
  competences?: Array<{ libelle: string }>;
  origineOffre: { urlOrigine: string };
  alternance?: boolean;
}

function mapOffer(raw: FTOffer): ScrapedOffer {
  const skills = raw.competences?.map((c) => c.libelle).filter(Boolean) || [];

  let contractType = CONTRACT_MAP[raw.typeContrat] || "CDD";
  if (raw.alternance || raw.natureContrat === "E2") {
    contractType = "ALTERNANCE";
  }

  let salaryMin: number | undefined;
  let salaryMax: number | undefined;
  if (raw.salaire?.libelle) {
    const match = raw.salaire.libelle.match(
      /(\d[\d\s]*(?:[.,]\d+)?)\s*(?:à|-)?\s*(\d[\d\s]*(?:[.,]\d+)?)?/
    );
    if (match) {
      salaryMin = parseFloat(match[1].replace(/\s/g, "").replace(",", "."));
      if (match[2]) {
        salaryMax = parseFloat(match[2].replace(/\s/g, "").replace(",", "."));
      }
    }
  }

  return {
    title: raw.intitule,
    companyName: raw.entreprise?.nom || "Entreprise confidentielle",
    location: raw.lieuTravail?.libelle || "France",
    description: raw.description || "",
    url:
      raw.origineOffre?.urlOrigine ||
      `https://candidat.francetravail.fr/offres/recherche/detail/${raw.id}`,
    source: "FRANCE_TRAVAIL",
    sourceId: raw.id,
    contractType,
    salaryMin,
    salaryMax,
    publishedAt: raw.dateCreation ? new Date(raw.dateCreation) : undefined,
    skills,
    duration: raw.dureeTravailLibelle,
  };
}

async function searchOffers(
  keyword: string,
  location: string | undefined,
  token: string,
  maxResults: number
): Promise<{ offers: FTOffer[]; total: number }> {
  const params = new URLSearchParams({
    motsCles: keyword,
    range: `0-${Math.min(maxResults, 149)}`,
    sort: "1",
  });

  // Filtre alternance si le mot-clé le suggère
  const kw = keyword.toLowerCase();
  if (kw.includes("alternance") || kw.includes("apprenti")) {
    params.set("typeContrat", "CCE");
  }

  // Filtre géo
  if (location) {
    const loc = location.toLowerCase().trim();
    if (REGION_MAP[loc]) {
      params.set("region", REGION_MAP[loc]);
    } else if (DEPT_MAP[loc]) {
      params.set("departement", DEPT_MAP[loc]);
    }
  }

  const response = await fetch(
    `https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`France Travail API (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return {
    offers: data.resultats || [],
    total: data.contentRange?.maxResults || 0,
  };
}

// --- Export du provider ---
export const franceTravailScraper: ScraperProvider = {
  name: "France Travail",
  source: "FRANCE_TRAVAIL",

  async scrape(config: ScraperConfig): Promise<ScraperResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    const allOffers: ScrapedOffer[] = [];
    const seenIds = new Set<string>();
    const maxResults = config.maxResults || 50;

    try {
      const token = await getAccessToken();

      for (const keyword of config.keywords) {
        const locations =
          config.locations.length > 0 ? config.locations : [undefined];

        for (const location of locations) {
          try {
            // Rate limiting : 1 requête/seconde
            await new Promise((r) => setTimeout(r, 1100));

            const { offers } = await searchOffers(
              keyword,
              location as string | undefined,
              token,
              maxResults
            );

            for (const raw of offers) {
              if (seenIds.has(raw.id)) continue;
              seenIds.add(raw.id);
              allOffers.push(mapOffer(raw));
            }
          } catch (err) {
            const msg = `"${keyword}" @ ${location || "France"}: ${
              err instanceof Error ? err.message : String(err)
            }`;
            errors.push(msg);
            console.error("[FranceTravail]", msg);
          }
        }
      }
    } catch (err) {
      errors.push(
        `Auth error: ${err instanceof Error ? err.message : String(err)}`
      );
    }

    return {
      source: "FRANCE_TRAVAIL",
      offers: allOffers.slice(0, maxResults),
      totalFound: allOffers.length,
      errors,
      durationMs: Date.now() - startTime,
    };
  },
};
