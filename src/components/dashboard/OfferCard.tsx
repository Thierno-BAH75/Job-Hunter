"use client";

import {
  MapPin,
  Building2,
  Clock,
  Bookmark,
  ExternalLink,
  Star,
} from "lucide-react";
import {
  cn,
  formatRelativeDate,
  getSourceLabel,
  getSourceColor,
  getMatchScoreBg,
  truncate,
} from "@/lib/utils";

interface OfferCardProps {
  offer: {
    id: string;
    title: string;
    companyName: string;
    location: string;
    description: string;
    url: string;
    source: string;
    contractType: string;
    matchScore: number | null;
    isBookmarked: boolean;
    extractedSkills: string[];
    publishedAt: string | null;
    scrapedAt: string;
    application?: {
      id: string;
      status: string;
    } | null;
  };
  onBookmark?: (id: string, bookmarked: boolean) => void;
}

export function OfferCard({ offer, onBookmark }: OfferCardProps) {
  return (
    <div className="group rounded-xl bg-card border border-border p-5 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        {/* Left: Main info */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Title + Source badge */}
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-medium text-foreground truncate">
              {offer.title}
            </h3>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0",
                getSourceColor(offer.source)
              )}
            >
              {getSourceLabel(offer.source)}
            </span>
            {offer.application && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-500 font-medium">
                Candidature en cours
              </span>
            )}
          </div>

          {/* Company + Location + Date */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Building2 className="w-3 h-3" />
              {offer.companyName}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {offer.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatRelativeDate(
                offer.publishedAt || offer.scrapedAt
              )}
            </span>
          </div>

          {/* Description excerpt */}
          <p className="text-xs text-muted-foreground leading-relaxed">
            {truncate(offer.description.replace(/<[^>]*>/g, ""), 200)}
          </p>

          {/* Skills */}
          {offer.extractedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {offer.extractedSkills.slice(0, 6).map((skill) => (
                <span
                  key={skill}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-accent text-accent-foreground"
                >
                  {skill}
                </span>
              ))}
              {offer.extractedSkills.length > 6 && (
                <span className="text-[10px] px-1.5 py-0.5 text-muted-foreground">
                  +{offer.extractedSkills.length - 6}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right: Actions + Score */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          {/* Match score */}
          {offer.matchScore !== null && (
            <div
              className={cn(
                "text-xs font-medium px-2 py-1 rounded-md flex items-center gap-1",
                getMatchScoreBg(offer.matchScore)
              )}
            >
              <Star className="w-3 h-3" />
              {Math.round(offer.matchScore)}%
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onBookmark?.(offer.id, !offer.isBookmarked)}
              className={cn(
                "p-1.5 rounded-md hover:bg-accent transition-colors",
                offer.isBookmarked
                  ? "text-yellow-500"
                  : "text-muted-foreground"
              )}
              title={offer.isBookmarked ? "Retirer des favoris" : "Ajouter aux favoris"}
            >
              <Bookmark
                className="w-4 h-4"
                fill={offer.isBookmarked ? "currentColor" : "none"}
              />
            </button>
            <a
              href={offer.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              title="Voir l'offre"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
