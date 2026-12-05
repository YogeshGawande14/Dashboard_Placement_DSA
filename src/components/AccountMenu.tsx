import { useState } from "react";
import { Cloud, CloudOff, LogOut, Mail, RefreshCw, UserRound } from "lucide-react";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { syncNow, useCloud } from "@/lib/cloud-sync";
import { AccountAvatar } from "@/components/AccountAvatar";
import { AccountCenterDialog } from "@/components/AccountCenterDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDashboardAccount } from "@/context/AccountContext";
import { cn } from "@/lib/utils";

function GoogleG() {
  return (
    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" className="shrink-0">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

/** Top-right account area: Google sign-in when signed out, profile + sync menu when signed in. */
export function AccountMenu() {
  const { user, ready, state, lastSynced } = useCloud();
  const { account } = useDashboardAccount();
  const [busy, setBusy] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [accountCenterOpen, setAccountCenterOpen] = useState(false);
  const [emailMode, setEmailMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);

  const signIn = async () => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    setBusy(false);
    if (result.error) toast.error("Couldn't sign in with Google. Please try again.");
  };

  const submitEmail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailBusy(true);
    try {
      if (emailMode === "sign-up") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        setPassword("");
        setEmailMode("sign-in");
        toast.success("Check your email to verify your address and finish creating your account.");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        toast.error(error.message);
        return;
      }
      setEmailOpen(false);
      setPassword("");
      toast.success("Signed in. Your progress is syncing online.");
    } finally {
      setEmailBusy(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    toast("Signed out. Your progress is still saved in this browser.");
  };

  if (!ready || !user) {
    return (
      <>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            type="button"
            variant="glass"
            onClick={() => setAccountCenterOpen(true)}
            aria-label="Open Account Center"
            title="Account Center"
            className="h-10 gap-2 rounded-full px-2.5 sm:px-3"
          >
            <AccountAvatar account={account} />
            <span className="hidden max-w-[9rem] truncate text-sm font-medium lg:inline">
              {account.displayName}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={signIn}
            disabled={busy || !ready}
            aria-label="Continue with Google"
            title="Sign in to save your progress online"
            className="h-10 gap-2.5 rounded-full border-google-border bg-google-bg px-3 text-sm font-medium text-google-text transition-opacity hover:bg-google-bg hover:text-google-text hover:opacity-90"
          >
            <GoogleG />
            <span className="hidden sm:inline">Continue with Google</span>
          </Button>
          <Button
            type="button"
            variant="glass"
            size="sm"
            onClick={() => setEmailOpen(true)}
            disabled={!ready}
            aria-label="Sign in with email"
            title="Sign in or create an account with email"
            className="h-10 rounded-full px-2.5 sm:px-3"
          >
            <Mail />
            <span className="hidden sm:inline">Email</span>
          </Button>
        </div>
        <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
          <DialogContent className="max-w-md border-border bg-popover">
            <form onSubmit={submitEmail} className="space-y-4">
              <DialogHeader>
                <DialogTitle className="font-mono">
                  {emailMode === "sign-up" ? "Create your account" : "Sign in with email"}
                </DialogTitle>
                <DialogDescription>
                  {emailMode === "sign-up"
                    ? "Verify your email address and choose a new password for your account."
                    : "Sign in to save your progress across devices."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="account-email">Email</Label>
                  <Input
                    id="account-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="account-password">Password</Label>
                  <Input
                    id="account-password"
                    type="password"
                    autoComplete={emailMode === "sign-up" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setEmailMode((mode) => (mode === "sign-in" ? "sign-up" : "sign-in"))}
                >
                  {emailMode === "sign-in" ? "Create account" : "Back to sign in"}
                </Button>
                <Button type="submit" variant="neon" disabled={emailBusy}>
                  {emailBusy ? "Please wait…" : emailMode === "sign-up" ? "Create account" : "Sign in"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <AccountCenterDialog open={accountCenterOpen} onOpenChange={setAccountCenterOpen} />
      </>
    );
  }

  const time = lastSynced ? new Date(lastSynced).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;
  const status =
    state === "syncing" ? "Saving online…" : state === "error" ? "Couldn't save online" : time ? `Saved online · ${time}` : "Saved online";

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          aria-label="Account and online saving"
          variant="ghost"
          className="relative h-auto gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-1 transition-colors hover:border-accent/60 sm:pr-3"
        >
          <AccountAvatar account={account} />
          <span className="hidden max-w-[9rem] truncate text-sm font-medium sm:inline">
            {account.displayName}
          </span>
          <span
            className={cn(
              "absolute left-7 top-0.5 h-3 w-3 rounded-full border-2 border-surface",
              state === "error" ? "bg-destructive" : state === "syncing" ? "bg-warning" : "bg-primary",
            )}
            aria-hidden
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-medium">{account.displayName}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="flex items-center gap-2 px-2 py-1.5 text-xs">
          {state === "error" ? (
            <CloudOff className="h-4 w-4 text-destructive" />
          ) : (
            <Cloud className={cn("h-4 w-4", state === "syncing" ? "text-warning" : "text-primary")} />
          )}
          <span>{status}</span>
        </div>
        <DropdownMenuItem onSelect={() => setAccountCenterOpen(true)}>
          <UserRound className="h-4 w-4" /> Account Center
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => syncNow()}>
          <RefreshCw className="h-4 w-4" /> Sync now
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOut className="h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
      <AccountCenterDialog open={accountCenterOpen} onOpenChange={setAccountCenterOpen} />
    </>
  );
}
