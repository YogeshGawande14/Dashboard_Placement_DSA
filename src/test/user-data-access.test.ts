import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cwd } from "node:process";
import { describe, expect, it } from "vitest";

const schemaMigration = readFileSync(
  resolve(cwd(), "drizzle/migrations/0000_create_user_data_sync.sql"),
  "utf8",
);
const privacyMigration = readFileSync(
  resolve(cwd(), "drizzle/migrations/0001_restrict_user_data_grants.sql"),
  "utf8",
);

describe("saved progress access", () => {
  it("enables row-level security and grants table access to signed-in users", () => {
    expect(schemaMigration).toContain("ALTER TABLE public.user_data ENABLE ROW LEVEL SECURITY;");
    expect(schemaMigration).toContain(
      "GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_data TO authenticated;",
    );
    expect(schemaMigration).toContain("GRANT ALL ON public.user_data TO service_role;");
  });

  it("lets signed-in users read only their own rows", () => {
    expect(schemaMigration).toContain(
      'FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);',
    );
  });

  it("lets signed-in users create rows only for their own account", () => {
    expect(schemaMigration).toContain(
      'FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);',
    );
  });

  it("keeps updates on rows owned by the signed-in user", () => {
    expect(schemaMigration).toContain(
      'FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);',
    );
  });

  it("lets signed-in users delete only their own rows", () => {
    expect(schemaMigration).toContain(
      'FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);',
    );
  });

  it("does not grant saved-data access to anonymous visitors", () => {
    expect(schemaMigration).not.toMatch(/GRANT\s+[^;]*\bTO\s+(?:anon|public)\b/i);
    expect(privacyMigration).toContain("REVOKE ALL PRIVILEGES ON TABLE public.user_data FROM anon;");
  });
});