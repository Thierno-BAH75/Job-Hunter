"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search, RefreshCw, ExternalLink, Bookmark, Filter,
  ChevronLeft, ChevronRight, Loader2, MapPin, Building2, Calendar,
} from "lucide-react";
import { cn, formatRelativeDate, getSourceLabel, getSourceColor, getStatusLabel, getMatchScoreBg, truncate } from "@/lib/utils";

interface Offer {
  id: string; title: string; companyName: string; location: string;
  url: string; source: string; contractType: string; status: string;
  matchScore: number | null; isBookmarked: boolean;
  salaryMin: number | null; salaryMax: number | null;
  publishedAt: string | null; scrapedAt: string;
  extractedSkills: string[]; remotePolicy: string | null;
}

interface Pagination { page: number; limit: number; total: number; totalPages: number; }

const TEMP_USER_ID = "00000000-0000-0000-0000-000000000001";

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [isScraping, setIsScraping] = useState(false);
  const [scrapeResult, setScrapeResult] = useState<string | null>(null);

  const fetchOffers = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ userId: TEMP_USER_ID, page: String(page), limit: "20" });
      if (search) params.set("search", search);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (sourceFilter !== "ALL") params.set("source", sourceFilter);
      const res = await fetch(`/api/offers?${params}`);
      const data = await res.json();
      setOffers(data.offers || []);
      setPagination(data.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 });
    } catch (err) { console.error("Fetch error:", err); }
    finally { setIsLoading(false); }
  }, [search, statusFilter, sourceFilter]);

  useEffect(() => { fetchOffers(); }, [fetchOffers]);

  const handleScrape = async () => {
    setIsScraping(true); setScrapeResult(null);
    try {
      const res = await fetch("/api/scraper", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: TEMP_USER_ID, sources: ["FRANCE_TRAVAIL"],
          keywords: ["alternance cybersécurité", "alternance réseaux systèmes", "alternance DevSecOps"],
          locations: ["Île-de-France"], maxResults: 50,
        }),
      });
      const data = await res.json();
      if (data.success) { setScrapeResult(`${data.summary.totalNew} nouvelles offres trouvées`); fetchOffers(); }
      else { setScrapeResult(`Erreur: ${data.error}`); }
    } catch { setScrapeResult("Erreur de connexion"); }
    finally { setIsScraping(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Offres</h1>
          <p className="text-sm text-muted-foreground mt-1">{pagination.total} offre{pagination.total !== 1 ? "s" : ""} trouvée{pagination.total !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={handleScrape} disabled={isScraping}
          className={cn("flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
            isScraping ? "bg-primary/20 text-primary/60 cursor-not-allowed" : "bg-primary text-primary-foreground hover:bg-primary/90")}>
          {isScraping ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {isScraping ? "Scraping en cours..." : "Lancer le scraping"}
        </button>
      </div>

      {scrapeResult && (
        <div className="px-4 py-3 rounded-lg bg-primary/10 text-primary text-sm border border-primary/20">{scrapeResult}</div>
      )}

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Rechercher par titre, entreprise, lieu..." value={search}
            onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && fetchOffers()}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg bg-card border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="ALL">Tous les statuts</option>
          <option value="NEW">Nouveau</option><option value="REVIEWED">Vu</option>
          <option value="BOOKMARKED">Favori</option><option value="APPLIED">Postulé</option>
          <option value="SKIPPED">Ignoré</option>
        </select>
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg bg-card border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="ALL">Toutes les sources</option>
          <option value="FRANCE_TRAVAIL">France Travail</option>
          <option value="LA_BONNE_ALTERNANCE">La Bonne Alternance</option>
          <option value="UN_JEUNE_UNE_SOLUTION">1jeune1solution</option>
          <option value="WELCOME_TO_THE_JUNGLE">WTTJ</option>
          <option value="INDEED">Indeed</option>
          <option value="HELLOWORK">HelloWork</option>
          <option value="LINKEDIN">LinkedIn</option>
          <option value="CYBERJOBS">Cyberjobs.fr</option>
          <option value="APEC">APEC</option>
          <option value="CSV_IMPORT">Import CSV</option>
          <option value="MANUAL">Manuel</option>
        </select>
        <button onClick={() => fetchOffers()} className="p-2.5 rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground transition-colors">
          <Filter className="w-4 h-4" />
        </button>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        ) : offers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Search className="w-10 h-10 mb-3 opacity-30" /><p className="text-sm">Aucune offre trouvée</p>
            <p className="text-xs mt-1">Lance un scraping ou ajuste tes filtres</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {offers.map((offer) => (
              <div key={offer.id} className="flex items-start gap-4 px-5 py-4 hover:bg-accent/50 transition-colors group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-medium text-foreground truncate">{offer.title}</h3>
                    {offer.matchScore && (
                      <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium shrink-0", getMatchScoreBg(offer.matchScore))}>
                        {Math.round(offer.matchScore)}%
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{truncate(offer.companyName, 30)}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{truncate(offer.location, 25)}</span>
                    {offer.publishedAt && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatRelativeDate(offer.publishedAt)}</span>}
                  </div>
                  {offer.extractedSkills.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      {offer.extractedSkills.slice(0, 4).map((skill) => (
                        <span key={skill} className="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground text-xs">{skill}</span>
                      ))}
                      {offer.extractedSkills.length > 4 && <span className="text-xs text-muted-foreground">+{offer.extractedSkills.length - 4}</span>}
                    </div>
                  )}
                </div>
                <span className={cn("px-2.5 py-1 rounded-md text-xs font-medium shrink-0", getSourceColor(offer.source))}>{getSourceLabel(offer.source)}</span>
                <span className="px-2.5 py-1 rounded-md bg-secondary text-secondary-foreground text-xs shrink-0">{getStatusLabel(offer.status)}</span>
                <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a href={offer.url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-md hover:bg-secondary transition-colors" title="Voir l'offre">
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                  </a>
                  <button className="p-2 rounded-md hover:bg-secondary transition-colors" title="Mettre en favori">
                    <Bookmark className={cn("w-3.5 h-3.5", offer.isBookmarked ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground")} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Page {pagination.page} sur {pagination.totalPages}</p>
          <div className="flex items-center gap-2">
            <button onClick={() => fetchOffers(pagination.page - 1)} disabled={pagination.page <= 1}
              className="p-2 rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => fetchOffers(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages}
              className="p-2 rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
