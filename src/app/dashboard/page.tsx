import {
  Search,
  Briefcase,
  CheckCircle,
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

// Placeholder stats — sera remplacé par des vraies données Prisma
const stats = [
  {
    label: "Offres trouvées",
    value: "0",
    icon: Search,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
  {
    label: "Candidatures",
    value: "0",
    icon: Briefcase,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
  {
    label: "Entretiens",
    value: "0",
    icon: CheckCircle,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
  },
  {
    label: "En attente",
    value: "0",
    icon: Clock,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
  },
  {
    label: "Taux de réponse",
    value: "0%",
    icon: TrendingUp,
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
  },
  {
    label: "Relances à faire",
    value: "0",
    icon: AlertCircle,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Tableau de bord
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Vue d&apos;ensemble de ta recherche d&apos;alternance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border"
          >
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-lg ${stat.bgColor}`}
            >
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder sections */}
      <div className="grid grid-cols-2 gap-6">
        {/* Recent offers */}
        <div className="rounded-xl bg-card border border-border p-6">
          <h2 className="text-base font-medium text-foreground mb-4">
            Offres récentes
          </h2>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Search className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">Aucune offre pour le moment</p>
            <p className="text-xs mt-1">
              Lance un scraping pour commencer
            </p>
          </div>
        </div>

        {/* Upcoming follow-ups */}
        <div className="rounded-xl bg-card border border-border p-6">
          <h2 className="text-base font-medium text-foreground mb-4">
            Prochaines relances
          </h2>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Clock className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">Aucune relance planifiée</p>
            <p className="text-xs mt-1">
              Postule à des offres pour voir les relances ici
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
