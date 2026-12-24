import { redirect } from "next/navigation";
import { Terminal } from "lucide-react";
import { getOrganizerSession } from "@/lib/auth";
import { isDevUser } from "@/lib/dev-auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getOrganizerSession();

  if (!session.isAuthenticated || !session.user) {
    redirect("/login?redirect=/dashboard");
  }

  if (!session.isOrganizer) {
    redirect("/?error=unauthorized_organizer_only");
  }

  const inDevMode = isDevUser(session.user);

  return (
    <div className="flex-1 bg-[#090d16] text-slate-100">
      {inDevMode && (
        <div className="border-b border-amber-500/25 bg-amber-500/10 px-4 py-2 text-center text-xs font-mono text-amber-200 flex items-center justify-center gap-2">
          <Terminal className="w-3.5 h-3.5 shrink-0" />
          <span>Developer Mode active (local dev only) — login bypassed with mock organizer. Use Sign Out in the navbar to exit.</span>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </div>
    </div>
  );
}
