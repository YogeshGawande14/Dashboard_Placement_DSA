import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, Link2, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AccountAvatar } from "@/components/AccountAvatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDashboardAccount } from "@/context/AccountContext";
import {
  DEFAULT_DASHBOARD_ACCOUNT,
  getCodingProfileUrls,
  normalizePhotoUrl,
  type AvatarPreset,
  type DashboardAccount,
} from "@/lib/dashboard-account";
import { compressProfileImage } from "@/lib/profile-image";

const AVATAR_PRESETS: { id: AvatarPreset; label: string }[] = [
  { id: "monogram", label: "Monogram" },
  { id: "grid", label: "Grid" },
  { id: "orbit", label: "Orbit" },
];

export function AccountCenterDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { account, saveAccount, resetAccount } = useDashboardAccount();
  const [draft, setDraft] = useState<DashboardAccount>(account);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const profileLinks = getCodingProfileUrls(draft);

  useEffect(() => {
    if (open) setDraft(account);
  }, [open, account]);

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const photoDataUrl = await compressProfileImage(file);
      setDraft((current) => ({ ...current, photoDataUrl, photoUrl: "" }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't prepare that image.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const photoUrl = normalizePhotoUrl(draft.photoUrl);
    if (photoUrl === null) {
      toast.error("Use a secure image link beginning with https://.");
      return;
    }
    const nextAccount: DashboardAccount = {
      ...draft,
      displayName: draft.displayName.trim() || DEFAULT_DASHBOARD_ACCOUNT.displayName,
      tagline: draft.tagline.trim(),
      photoUrl,
      leetcodeUsername: draft.leetcodeUsername.trim().replace(/^@/, ""),
      githubUsername: draft.githubUsername.trim().replace(/^@/, ""),
    };
    if (!saveAccount(nextAccount)) {
      toast.error("Your browser couldn't save these account changes.");
      return;
    }
    toast.success("Account details saved.");
    onOpenChange(false);
  }

  function handleReset() {
    if (!resetAccount()) {
      toast.error("Your browser couldn't reset the profile.");
      return;
    }
    setDraft({ ...DEFAULT_DASHBOARD_ACCOUNT });
    toast.success("Profile reset to its neutral defaults.");
    onOpenChange(false);
  }

  function setField<K extends keyof DashboardAccount>(field: K, value: DashboardAccount[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-popover sm:max-w-2xl">
        <form onSubmit={handleSave} className="space-y-6">
          <DialogHeader>
            <DialogTitle className="font-mono">Account Center</DialogTitle>
          </DialogHeader>

          <div className="grid gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <AccountAvatar account={draft} className="h-16 w-16 text-lg" />
                <div className="min-w-0">
                  <p className="break-words font-semibold">{draft.displayName}</p>
                  {draft.tagline && (
                    <p className="break-words text-sm text-muted-foreground">{draft.tagline}</p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  aria-label="Choose profile photo"
                  className="sr-only"
                  onChange={handlePhotoChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus /> {busy ? "Preparing…" : "Upload photo"}
                </Button>
                {(draft.photoDataUrl || draft.photoUrl) && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setDraft((current) => ({ ...current, photoDataUrl: "", photoUrl: "" }))
                    }
                  >
                    <Trash2 /> Remove photo
                  </Button>
                )}
              </div>
              <label className="block space-y-1.5 text-sm font-medium">
                Photo URL
                <Input
                  type="url"
                  value={draft.photoUrl}
                  placeholder="https://…"
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      photoUrl: event.target.value,
                      photoDataUrl: "",
                    }))
                  }
                />
              </label>
              <div className="space-y-2">
                <span className="text-sm font-medium">Avatar style</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Avatar style">
                  {AVATAR_PRESETS.map((preset) => (
                    <Button
                      key={preset.id}
                      type="button"
                      size="sm"
                      variant={draft.avatarPreset === preset.id ? "cyan" : "outline"}
                      aria-pressed={draft.avatarPreset === preset.id}
                      aria-label={preset.label}
                      onClick={() => setField("avatarPreset", preset.id)}
                    >
                      <AccountAvatar
                        account={{ ...draft, avatarPreset: preset.id, photoDataUrl: "", photoUrl: "" }}
                        className="h-6 w-6"
                      />
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>
            </section>

            <div className="space-y-4">
              <label className="block space-y-1.5 text-sm font-medium">
                Display name
                <Input
                  autoComplete="name"
                  value={draft.displayName}
                  onChange={(event) => setField("displayName", event.target.value)}
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                Tagline / goal
                <Input
                  value={draft.tagline}
                  onChange={(event) => setField("tagline", event.target.value)}
                />
              </label>
              <div className="space-y-3 border-t border-border pt-4">
                <h3 className="font-mono text-sm font-semibold">Coding profiles</h3>
                <label className="block space-y-1.5 text-sm font-medium">
                  LeetCode username
                  <Input
                    autoComplete="off"
                    value={draft.leetcodeUsername}
                    onChange={(event) => setField("leetcodeUsername", event.target.value)}
                    placeholder="Optional"
                  />
                </label>
                {profileLinks.leetcode && (
                  <a
                    href={profileLinks.leetcode}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                  >
                    <Link2 className="h-3 w-3" /> Open LeetCode profile
                  </a>
                )}
                <label className="block space-y-1.5 text-sm font-medium">
                  GitHub username
                  <Input
                    autoComplete="off"
                    value={draft.githubUsername}
                    onChange={(event) => setField("githubUsername", event.target.value)}
                    placeholder="Optional"
                  />
                </label>
                {profileLinks.github && (
                  <a
                    href={profileLinks.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                  >
                    <Link2 className="h-3 w-3" /> Open GitHub profile
                  </a>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button type="button" variant="ghost" onClick={handleReset}>
              <RotateCcw /> Reset Profile
            </Button>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="neon" disabled={busy}>
                Save Changes
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}