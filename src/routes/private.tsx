import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { acceptsPrivatePin } from "@/lib/private-tools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceTabs, WorkspaceTitle } from "@/components/dashboard/Workspace";
import { HabitTracker } from "@/components/dashboard/HabitTracker";
import { ExpenseManager } from "@/components/dashboard/ExpenseManager";
export const Route = createFileRoute("/private")({
  head: () => ({
    meta: [
      { title: "Private Habits & Expenses | DevPulse" },
      {
        name: "description",
        content: "Personal habit streaks and expense tracking behind a shared privacy screen.",
      },
      { property: "og:title", content: "Private Habits & Expenses | DevPulse" },
      { property: "og:description", content: "Your habits and personal finance workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Private,
});
function Private() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [tab, setTab] = useState("Habit Tracker");
  return (
    <div className="space-y-5">
      <WorkspaceTitle title="Private">
        {unlocked && (
          <Button
            variant="glass"
            onClick={() => {
              setUnlocked(false);
              setPin("");
            }}
          >
            <Lock />
            Lock
          </Button>
        )}
      </WorkspaceTitle>
      {!unlocked ? (
        <section className="mx-auto max-w-sm space-y-4 py-10">
          <Lock className="mx-auto h-10 w-10 text-accent" />
          <h3 className="text-center text-lg font-semibold">Private workspace locked</h3>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (acceptsPrivatePin(pin)) {
                setUnlocked(true);
                setPin("");
                setError(false);
              } else {
                setError(true);
                setPin("");
              }
            }}
          >
            <Input
              aria-label="Private PIN"
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="off"
              placeholder="Enter PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              required
            />
            {error && (
              <p role="alert" className="text-sm text-destructive">
                Incorrect PIN.
              </p>
            )}
            <Button type="submit" className="w-full">
              <Unlock />
              Unlock
            </Button>
          </form>
        </section>
      ) : (
        <>
          <WorkspaceTabs
            items={["Habit Tracker", "Expense Manager"]}
            value={tab}
            onChange={setTab}
          />
          {tab === "Habit Tracker" ? <HabitTracker /> : <ExpenseManager />}
        </>
      )}
    </div>
  );
}
