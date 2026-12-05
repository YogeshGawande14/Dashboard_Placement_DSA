export type AvatarPreset = "monogram" | "grid" | "orbit";

export interface DashboardAccount {
  displayName: string;
  tagline: string;
  avatarPreset: AvatarPreset;
  photoDataUrl: string;
  photoUrl: string;
  leetcodeUsername: string;
  githubUsername: string;
}

export const ACCOUNT_STORAGE_KEY = "dashboard_user_account";

export const DEFAULT_DASHBOARD_ACCOUNT: DashboardAccount = {
  displayName: "Guest Learner",
  tagline: "Personal Growth & Study Workspace",
  avatarPreset: "monogram",
  photoDataUrl: "",
  photoUrl: "",
  leetcodeUsername: "",
  githubUsername: "",
};

const AVATAR_PRESETS: AvatarPreset[] = ["monogram", "grid", "orbit"];

export function getAccountInitials(displayName: string): string {
  const initials = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
  return initials || "GL";
}

/** Only secure web image URLs are accepted; empty input means no remote photo. */
export function normalizePhotoUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" && url.hostname ? url.toString() : null;
  } catch {
    return null;
  }
}

export function normalizeDashboardAccount(value: unknown): DashboardAccount {
  if (!value || typeof value !== "object") return { ...DEFAULT_DASHBOARD_ACCOUNT };
  const saved = value as Partial<DashboardAccount>;
  const photoUrl = typeof saved.photoUrl === "string" ? normalizePhotoUrl(saved.photoUrl) : "";
  return {
    displayName:
      typeof saved.displayName === "string" && saved.displayName.trim()
        ? saved.displayName.trim()
        : DEFAULT_DASHBOARD_ACCOUNT.displayName,
    tagline: typeof saved.tagline === "string" ? saved.tagline.trim() : DEFAULT_DASHBOARD_ACCOUNT.tagline,
    avatarPreset:
      typeof saved.avatarPreset === "string" && AVATAR_PRESETS.includes(saved.avatarPreset as AvatarPreset)
        ? (saved.avatarPreset as AvatarPreset)
        : DEFAULT_DASHBOARD_ACCOUNT.avatarPreset,
    photoDataUrl:
      typeof saved.photoDataUrl === "string" && saved.photoDataUrl.startsWith("data:image/")
        ? saved.photoDataUrl
        : "",
    photoUrl: photoUrl ?? "",
    leetcodeUsername: typeof saved.leetcodeUsername === "string" ? saved.leetcodeUsername.trim() : "",
    githubUsername: typeof saved.githubUsername === "string" ? saved.githubUsername.trim() : "",
  };
}

export function getCodingProfileUrls(account: DashboardAccount) {
  const leetcodeUsername = account.leetcodeUsername.trim().replace(/^@/, "");
  const githubUsername = account.githubUsername.trim().replace(/^@/, "");
  return {
    leetcode: leetcodeUsername
      ? `https://leetcode.com/u/${encodeURIComponent(leetcodeUsername)}/`
      : null,
    github: githubUsername ? `https://github.com/${encodeURIComponent(githubUsername)}` : null,
  };
}