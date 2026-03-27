import type { ScraperProvider } from "./base";
import { franceTravailScraper } from "./france-travail";

export const scraperRegistry: Record<string, ScraperProvider> = {
  FRANCE_TRAVAIL: franceTravailScraper,
  // Sprint 2 :
  // WELCOME_TO_THE_JUNGLE: wttjScraper,
  // INDEED: indeedScraper,
  // HELLOWORK: helloworkScraper,
};

export function getAvailableScrapers(): string[] {
  return Object.keys(scraperRegistry);
}

export function getScraper(source: string): ScraperProvider | undefined {
  return scraperRegistry[source];
}
