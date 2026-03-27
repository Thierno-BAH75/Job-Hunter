import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scraperRegistry } from "@/lib/scrapers/registry";
import type { ScrapedOffer } from "@/lib/scrapers/base";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      sources = ["FRANCE_TRAVAIL"],
      keywords = ["alternance cybersécurité", "alternance réseaux systèmes", "alternance DevSecOps"],
      locations = ["Île-de-France"],
      maxResults = 50,
      userId,
    } = body;

    if (!userId) {
      return NextResponse.json({ error: "userId requis" }, { status: 400 });
    }

    const results = [];
    let totalNew = 0;
    let totalDuplicate = 0;

    for (const source of sources) {
      const scraper = scraperRegistry[source];
      if (!scraper) {
        results.push({ source, error: `Scraper "${source}" non disponible` });
        continue;
      }

      const result = await scraper.scrape({ keywords, locations, maxResults });
      let newCount = 0;
      let dupCount = 0;

      for (const offer of result.offers) {
        try {
          const data = buildOfferData(offer, userId);
          await prisma.jobOffer.upsert({
            where: { source_sourceId: { source: data.source as never, sourceId: offer.sourceId } },
            create: data as never,
            update: { description: data.description, salaryMin: data.salaryMin, salaryMax: data.salaryMax, updatedAt: new Date() },
          });
          newCount++;
        } catch (err: unknown) {
          if (err instanceof Error && err.message.includes("Unique constraint")) { dupCount++; }
          else { console.error("[Scraper] DB:", err); }
        }
      }

      totalNew += newCount;
      totalDuplicate += dupCount;
      results.push({ source, offersFound: result.totalFound, offersSaved: newCount, duplicates: dupCount, errors: result.errors, durationMs: result.durationMs });
    }

    return NextResponse.json({ success: true, summary: { totalNew, totalDuplicate }, results });
  } catch (err) {
    console.error("[Scraper API]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Erreur serveur" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    available: Object.keys(scraperRegistry),
    defaultKeywords: ["alternance cybersécurité", "alternance réseaux systèmes", "alternance DevSecOps"],
    defaultLocations: ["Île-de-France"],
  });
}

function buildOfferData(offer: ScrapedOffer, userId: string) {
  return {
    userId, title: offer.title, companyName: offer.companyName, description: offer.description,
    location: offer.location, url: offer.url, source: offer.source, sourceId: offer.sourceId,
    contractType: offer.contractType || "ALTERNANCE", salaryMin: offer.salaryMin, salaryMax: offer.salaryMax,
    publishedAt: offer.publishedAt, duration: offer.duration, extractedSkills: offer.skills || [],
    extractedKeywords: [], scrapedAt: new Date(), status: "NEW",
  };
}
