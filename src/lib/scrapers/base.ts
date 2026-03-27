// ============================================================================
// Base Scraper Interface
// ============================================================================
// Tous les scrapers (France Travail, Indeed, WTTJ, etc.) implémentent
// cette interface pour garantir un format de sortie uniforme.

export interface ScrapedOffer {
  title: string;
  companyName: string;
  location: string;
  description: string;
  url: string;
  source: string;
  sourceId: string;
  contractType?: string;
  remotePolicy?: string;
  salaryMin?: number;
  salaryMax?: number;
  publishedAt?: Date;
  duration?: string;
  skills?: string[];
}

export interface ScraperResult {
  source: string;
  offers: ScrapedOffer[];
  totalFound: number;
  errors: string[];
  durationMs: number;
}

export interface ScraperConfig {
  keywords: string[];
  locations: string[];
  contractTypes?: string[];
  maxResults?: number;
}

export interface ScraperProvider {
  name: string;
  source: string;
  scrape(config: ScraperConfig): Promise<ScraperResult>;
}
