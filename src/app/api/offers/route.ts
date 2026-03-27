import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const status = searchParams.get("status");
  const source = searchParams.get("source");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const sortBy = searchParams.get("sortBy") || "scrapedAt";
  const sortOrder = searchParams.get("sortOrder") || "desc";

  if (!userId) {
    return NextResponse.json({ error: "userId requis" }, { status: 400 });
  }

  const where: Record<string, unknown> = { userId };
  if (status && status !== "ALL") where.status = status;
  if (source && source !== "ALL") where.source = source;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { companyName: { contains: search, mode: "insensitive" } },
      { location: { contains: search, mode: "insensitive" } },
    ];
  }

  const [offers, total] = await Promise.all([
    prisma.jobOffer.findMany({
      where: where as never,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true, title: true, companyName: true, location: true, url: true,
        source: true, contractType: true, status: true, matchScore: true,
        isBookmarked: true, salaryMin: true, salaryMax: true,
        publishedAt: true, scrapedAt: true, extractedSkills: true, remotePolicy: true,
      },
    }),
    prisma.jobOffer.count({ where: where as never }),
  ]);

  return NextResponse.json({
    offers,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}
