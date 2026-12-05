import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAccountInitials, type DashboardAccount } from "@/lib/dashboard-account";
import { cn } from "@/lib/utils";

export function AccountAvatar({
  account,
  className,
  fallbackClassName,
}: {
  account: DashboardAccount;
  className?: string;
  fallbackClassName?: string;
}) {
  const photo = account.photoDataUrl || account.photoUrl || undefined;
  return (
    <Avatar
      className={cn("h-8 w-8 shrink-0 border border-border", className)}
      role="img"
      aria-label={`${account.displayName} avatar`}
    >
      {photo && <AvatarImage src={photo} alt={`${account.displayName} profile photo`} />}
      <AvatarFallback
        className={cn("bg-muted font-mono text-xs font-bold text-primary", fallbackClassName)}
      >
        <AvatarMark account={account} />
      </AvatarFallback>
    </Avatar>
  );
}

function AvatarMark({ account }: { account: DashboardAccount }) {
  const initials = getAccountInitials(account.displayName);
  if (account.avatarPreset === "grid") {
    return (
      <span className="relative grid h-full w-full place-content-center" aria-hidden="true">
        <span className="absolute inset-2 grid grid-cols-2 gap-0.5">
          <span className="rounded-sm bg-primary/70" />
          <span className="rounded-sm bg-accent/70" />
          <span className="rounded-sm bg-accent/50" />
          <span className="rounded-sm bg-primary/40" />
        </span>
        <span className="relative rounded-sm bg-muted px-0.5 text-[8px]">{initials}</span>
      </span>
    );
  }
  if (account.avatarPreset === "orbit") {
    return (
      <span className="relative grid h-full w-full place-content-center" aria-hidden="true">
        <span className="absolute inset-1 rounded-full border border-primary/60" />
        <span className="absolute left-1 top-1 h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="relative text-[9px]">{initials}</span>
      </span>
    );
  }
  return <span aria-hidden="true">{initials}</span>;
}