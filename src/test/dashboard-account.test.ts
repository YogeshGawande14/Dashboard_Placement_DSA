import { describe, expect, it } from "vitest";
import {
  ACCOUNT_STORAGE_KEY,
  DEFAULT_DASHBOARD_ACCOUNT,
  getAccountInitials,
  getCodingProfileUrls,
  normalizeDashboardAccount,
  normalizePhotoUrl,
} from "@/lib/dashboard-account";

describe("dashboard account settings", () => {
  it("uses the requested standalone localStorage key", () => {
    expect(ACCOUNT_STORAGE_KEY).toBe("dashboard_user_account");
  });

  it("keeps optional coding profile links empty until a username is provided", () => {
    expect(DEFAULT_DASHBOARD_ACCOUNT.leetcodeUsername).toBe("");
    expect(DEFAULT_DASHBOARD_ACCOUNT.githubUsername).toBe("");
    expect(getCodingProfileUrls(DEFAULT_DASHBOARD_ACCOUNT)).toEqual({ leetcode: null, github: null });
    expect(
      getCodingProfileUrls({
        ...DEFAULT_DASHBOARD_ACCOUNT,
        leetcodeUsername: "learner.one",
        githubUsername: "@sample-user",
      }),
    ).toEqual({
      leetcode: "https://leetcode.com/u/learner.one/",
      github: "https://github.com/sample-user",
    });
  });

  it("creates initials from the chosen display name and safely falls back when blank", () => {
    expect(getAccountInitials("Guest Learner")).toBe("GL");
    expect(getAccountInitials("  Ada   Lovelace  ")).toBe("AL");
    expect(getAccountInitials("  ")).toBe("GL");
  });

  it("accepts secure photo URLs and rejects executable or insecure schemes", () => {
    expect(normalizePhotoUrl("https://images.example.test/profile.png")).toBe(
      "https://images.example.test/profile.png",
    );
    expect(normalizePhotoUrl("javascript:alert(1)")).toBeNull();
    expect(normalizePhotoUrl("http://images.example.test/profile.png")).toBeNull();
    expect(normalizePhotoUrl("  ")).toBe("");
  });

  it("fills missing profile fields with safe defaults", () => {
    expect(
      normalizeDashboardAccount({
        displayName: "",
        avatarPreset: "unknown",
        photoDataUrl: "https://not-a-data-url.test/photo.png",
      }),
    ).toEqual({
      ...DEFAULT_DASHBOARD_ACCOUNT,
      displayName: DEFAULT_DASHBOARD_ACCOUNT.displayName,
    });
  });
});