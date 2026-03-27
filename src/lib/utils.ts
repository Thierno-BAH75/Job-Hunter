import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatRelativeDate(date: Date | string): string {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaines`;
  return formatDate(date);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "…";
}

export function getMatchScoreColor(score: number): string {
  if (score >= 80) return "text-green-500";
  if (score >= 60) return "text-yellow-500";
  if (score >= 40) return "text-orange-500";
  return "text-red-500";
}

export function getMatchScoreBg(score: number): string {
  if (score >= 80) return "bg-green-500/10 text-green-500";
  if (score >= 60) return "bg-yellow-500/10 text-yellow-500";
  if (score >= 40) return "bg-orange-500/10 text-orange-500";
  return "bg-red-500/10 text-red-500";
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    NEW: "Nouveau",
    REVIEWED: "Vu",
    BOOKMARKED: "Favori",
    APPLIED: "Postulé",
    SKIPPED: "Ignoré",
    EXPIRED: "Expiré",
    TO_APPLY: "À postuler",
    FOLLOW_UP: "Relance",
    INTERVIEW_SCHEDULED: "Entretien planifié",
    INTERVIEW_DONE: "Entretien passé",
    TECHNICAL_TEST: "Test technique",
    OFFER_RECEIVED: "Offre reçue",
    ACCEPTED: "Accepté",
    REJECTED: "Refusé",
    NO_RESPONSE: "Sans réponse",
    WITHDRAWN: "Retiré",
  };
  return labels[status] || status;
}

export function getSourceLabel(source: string): string {
  const labels: Record<string, string> = {
    // Généralistes
    FRANCE_TRAVAIL: "France Travail",
    LA_BONNE_ALTERNANCE: "La Bonne Alternance",
    UN_JEUNE_UNE_SOLUTION: "1jeune1solution",
    WELCOME_TO_THE_JUNGLE: "WTTJ",
    INDEED: "Indeed",
    HELLOWORK: "HelloWork",
    LINKEDIN: "LinkedIn",
    APEC: "APEC",
    GLASSDOOR: "Glassdoor",
    MONSTER: "Monster",
    JOOBLE: "Jooble",
    METEOJOB: "Meteojob",
    // Étudiants / Alternance
    JOBTEASER: "JobTeaser",
    LETUDIANT: "L'Étudiant",
    STUDYRAMA: "Studyrama",
    STAGE_FR: "Stage.fr",
    CAPCAMPUS: "Capcampus",
    MYFUTURE: "Myfuture",
    WALT: "Walt",
    VIADEO: "Viadeo",
    // Tech / Cyber
    CYBERJOBS: "Cyberjobs.fr",
    WELOVEDEVS: "WeLoveDevs",
    LESJEUDIS: "LesJeudis",
    CHOOSEYOURBOSS: "ChooseYourBoss",
    YOURJAM: "YourJAM",
    DOGFINANCE: "DogFinance",
    EMPLOI_PUBLIC: "Emploi Public",
    CCI: "CCI",
    // Autres
    MANUAL: "Manuel",
    CSV_IMPORT: "Import CSV",
    CHROME_EXTENSION: "Extension Chrome",
  };
  return labels[source] || source;
}

export function getSourceColor(source: string): string {
  const colors: Record<string, string> = {
    // Généralistes
    FRANCE_TRAVAIL: "bg-blue-500/10 text-blue-500",
    LA_BONNE_ALTERNANCE: "bg-emerald-500/10 text-emerald-500",
    UN_JEUNE_UNE_SOLUTION: "bg-emerald-500/10 text-emerald-500",
    WELCOME_TO_THE_JUNGLE: "bg-yellow-500/10 text-yellow-500",
    INDEED: "bg-purple-500/10 text-purple-500",
    HELLOWORK: "bg-cyan-500/10 text-cyan-500",
    LINKEDIN: "bg-sky-500/10 text-sky-500",
    APEC: "bg-rose-500/10 text-rose-500",
    GLASSDOOR: "bg-green-500/10 text-green-500",
    MONSTER: "bg-violet-500/10 text-violet-500",
    JOOBLE: "bg-orange-500/10 text-orange-500",
    METEOJOB: "bg-teal-500/10 text-teal-500",
    // Étudiants
    JOBTEASER: "bg-indigo-500/10 text-indigo-500",
    LETUDIANT: "bg-pink-500/10 text-pink-500",
    STUDYRAMA: "bg-amber-500/10 text-amber-500",
    STAGE_FR: "bg-lime-500/10 text-lime-500",
    CAPCAMPUS: "bg-fuchsia-500/10 text-fuchsia-500",
    MYFUTURE: "bg-sky-500/10 text-sky-500",
    WALT: "bg-teal-500/10 text-teal-500",
    VIADEO: "bg-orange-500/10 text-orange-500",
    // Tech / Cyber
    CYBERJOBS: "bg-red-500/10 text-red-500",
    WELOVEDEVS: "bg-pink-500/10 text-pink-500",
    LESJEUDIS: "bg-indigo-500/10 text-indigo-500",
    CHOOSEYOURBOSS: "bg-violet-500/10 text-violet-500",
    YOURJAM: "bg-amber-500/10 text-amber-500",
    DOGFINANCE: "bg-cyan-500/10 text-cyan-500",
    EMPLOI_PUBLIC: "bg-blue-500/10 text-blue-500",
    CCI: "bg-teal-500/10 text-teal-500",
    // Autres
    MANUAL: "bg-gray-500/10 text-gray-400",
    CSV_IMPORT: "bg-green-500/10 text-green-500",
    CHROME_EXTENSION: "bg-yellow-500/10 text-yellow-500",
  };
  return colors[source] || "bg-gray-500/10 text-gray-400";
}
