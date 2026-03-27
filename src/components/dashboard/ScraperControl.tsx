"use client";

import { useState } from "react";
import {
  Search,
  Loader2,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ScraperResult {
  success: boolean;
  summary?: {
    totalFound: number;
    scraped: number;
    unique: number;
    duplicates: number;
    saved: number;
    errors: number;
    sources: Array<{
      source: string;
      found: number;
      scraped: number;
      durationMs: number;
      errors: string[];
    }>;
  };
  error?: string;
}

const DEFAULT_KEYWORDS = [
  "alternance cybersécurité",
  "alternance sécurité informatique",
  "alternance réseaux systèmes",
  "apprenti ingénieur sécurité",
  "alternance SOC",
  "alternance DevSecOps",
];

const SOURCES = [
  { id: "FRANCE_TRAVAIL", label: "France Travail", available: true },
  { id: "WELCOME_TO_THE_JUNGLE", label: "WTTJ", available: false },
  { id: "INDEED", label: "Indeed", available: false },
  { id: "HELLOWORK", label: "HelloWork", available: false },
];

export function ScraperControl() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScraperResult | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [keywords, setKeywords] = useState(DEFAULT_KEYWORDS.slice(0, 3));

  async function handleScrape() {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/scraper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keywords,
          locations: ["Île-de-France"],
          sources: ["FRANCE_TRAVAIL"],
          contractTypes: ["ALTERNANCE"],
          maxResults: 50,
        }),
      });

      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ success: false, error: "Erreur réseau" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl bg-card border border-border p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-foreground">
            Scraper d&apos;offres
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Récupère les offres d&apos;alternance depuis les jobboards
          </p>
        </div>
        <button
          onClick={handleScrape}
          disabled={loading}
          className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          {loading ? "Scraping..." : "Lancer le scraping"}
        </button>
      </div>

      {/* Sources */}
      <div className="flex gap-2">
        {SOURCES.map((s) => (
          <span
            key={s.id}
            className={cn(
              "text-xs px-2.5 py-1 rounded-md",
              s.available
                ? "bg-green-500/10 text-green-500"
                : "bg-muted text-muted-foreground"
            )}
          >
            {s.label}
            {!s.available && " (bientôt)"}
          </span>
        ))}
      </div>

      {/* Advanced toggle */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronDown
          className={cn(
            "w-3 h-3 transition-transform",
            showAdvanced && "rotate-180"
          )}
        />
        Mots-clés de recherche
      </button>

      {showAdvanced && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {DEFAULT_KEYWORDS.map((kw) => (
              <button
                key={kw}
                onClick={() =>
                  setKeywords((prev) =>
                    prev.includes(kw)
                      ? prev.filter((k) => k !== kw)
                      : [...prev, kw]
                  )
                }
                className={cn(
                  "text-xs px-2.5 py-1.5 rounded-md border transition-colors",
                  keywords.includes(kw)
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/50"
                )}
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div
          className={cn(
            "rounded-lg p-4 text-sm",
            result.success
              ? "bg-green-500/5 border border-green-500/20"
              : "bg-destructive/5 border border-destructive/20"
          )}
        >
          {result.success && result.summary ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-green-500">
                <CheckCircle className="w-4 h-4" />
                <span className="font-medium">Scraping terminé</span>
              </div>
              <div className="grid grid-cols-4 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Trouvées</p>
                  <p className="font-medium text-foreground">
                    {result.summary.totalFound}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Uniques</p>
                  <p className="font-medium text-foreground">
                    {result.summary.unique}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Sauvegardées</p>
                  <p className="font-medium text-foreground">
                    {result.summary.saved}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Doublons</p>
                  <p className="font-medium text-foreground">
                    {result.summary.duplicates}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-4 h-4" />
              <span>{result.error || "Erreur inconnue"}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
