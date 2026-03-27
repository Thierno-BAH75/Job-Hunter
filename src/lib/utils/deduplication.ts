// ============================================================================
// Dédoublonnage cross-plateformes
// ============================================================================
// Détecte les offres identiques postées sur plusieurs plateformes
// en comparant le titre, l'entreprise, et la localisation.

import type { ScrapedOffer } from "../scrapers/base";

/**
 * Normalise une string pour la comparaison
 */
function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Retirer les accents
    .replace(/[^a-z0-9\s]/g, "") // Garder que alphanum + espaces
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Génère une clé de dédoublonnage pour une offre
 */
export function generateDedupeKey(offer: ScrapedOffer): string {
  const title = normalize(offer.title).slice(0, 50);
  const company = normalize(offer.companyName).slice(0, 30);
  // On prend juste la ville (premier mot avant la virgule)
  const city = normalize(offer.location.split(",")[0] || "").slice(0, 20);

  return `${title}|${company}|${city}`;
}

/**
 * Dédoublonne une liste d'offres de sources multiples.
 * En cas de doublon, on garde la source prioritaire.
 */
export function deduplicateOffers(
  offers: ScrapedOffer[],
  sourcePriority: string[] = [
    "FRANCE_TRAVAIL",
    "WELCOME_TO_THE_JUNGLE",
    "INDEED",
    "HELLOWORK",
    "LINKEDIN",
  ]
): { unique: ScrapedOffer[]; duplicateCount: number } {
  const seen = new Map<string, ScrapedOffer>();
  let duplicateCount = 0;

  // Trier par priorité de source
  const sorted = [...offers].sort((a, b) => {
    const aPriority = sourcePriority.indexOf(a.source);
    const bPriority = sourcePriority.indexOf(b.source);
    return (
      (aPriority === -1 ? 999 : aPriority) -
      (bPriority === -1 ? 999 : bPriority)
    );
  });

  for (const offer of sorted) {
    const key = generateDedupeKey(offer);
    if (!seen.has(key)) {
      seen.set(key, offer);
    } else {
      duplicateCount++;
    }
  }

  return {
    unique: Array.from(seen.values()),
    duplicateCount,
  };
}
