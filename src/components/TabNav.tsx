import { Link, useLocation } from "@tanstack/react-router";
import { FolderKanban, Timer, Library, BriefcaseBusiness, Lock, ListChecks } from "lucide-react";
import { primarySection } from "@/lib/navigation";

export const NAV_ITEMS = [
  { to: "/", label: "DSA", short: "DSA", icon: ListChecks },
  { to: "/focus", label: "Focus", short: "Focus", icon: Timer },
  { to: "/study", label: "Study", short: "Study", icon: Library },
  { to: "/projects", label: "Projects", short: "Projects", icon: FolderKanban },
  { to: "/placement", label: "Placement", short: "Placement", icon: BriefcaseBusiness },
  { to: "/private", label: "Private", short: "Private", icon: Lock },
] as const;

/** Phone-only section tabs (the sidebar takes over from tablet width up). */
export function TabNav() {
  const current = primarySection(useLocation().pathname);
  return (
    <nav
      className="glass grid grid-cols-3 gap-1 rounded-xl p-1.5 sm:grid-cols-6 md:hidden"
      aria-label="Sections"
    >
      {NAV_ITEMS.map(({ to, short, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          data-section-active={current === to}
          aria-current={current === to ? "page" : undefined}
          activeOptions={{ exact: true }}
          className="flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground data-[section-active=true]:bg-sidebar-accent data-[section-active=true]:text-sidebar-accent-foreground"
        >
          <Icon className="h-4 w-4" />
          <span>{short}</span>
        </Link>
      ))}
    </nav>
  );
}
