import { redirect } from "next/navigation";

export default function Home() {
  // Pour le MVP, on redirige directement vers le dashboard
  // Plus tard on ajoutera une landing page + check auth
  redirect("/dashboard");
}
