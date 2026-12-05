import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { newId, usePersistentState } from "@/lib/storage";
import {
  friendBalance,
  moneySummary,
  type Friend,
  type MoneyEntry,
  type MoneyType,
} from "@/lib/private-tools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { selectClass } from "./Workspace";
const rupees = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
export function ExpenseManager() {
  const [friends, setFriends] = usePersistentState<Friend[]>("private:friends:v1", []);
  const [entries, setEntries] = usePersistentState<MoneyEntry[]>("private:expenses:v1", []);
  const [friendName, setFriendName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState<MoneyType>("Expense");
  const [friend, setFriend] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const summary = moneySummary(entries);
  return (
    <section className="space-y-6">
      <h3 className="text-lg font-semibold">Expense Manager</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total Spent", value: summary.spent, color: "text-foreground" },
          { label: "Pending to Receive", value: summary.receive, color: "text-primary" },
          { label: "Pending to Pay", value: summary.pay, color: "text-warning" },
        ].map((s) => (
          <article key={s.label} className="rounded-lg border border-border bg-surface p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={`mt-2 break-words font-mono text-xl font-bold ${s.color}`}>
              {rupees(s.value)}
            </p>
          </article>
        ))}
      </div>
      <section className="space-y-3">
        <h4 className="font-semibold">Friends & net balances</h4>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!friendName.trim()) return;
            setFriends((v) => [...v, { id: newId(), name: friendName.trim() }]);
            setFriendName("");
          }}
        >
          <Input
            aria-label="Friend name"
            placeholder="Friend name"
            value={friendName}
            onChange={(e) => setFriendName(e.target.value)}
            required
          />
          <Button type="submit">
            <Plus />
            Add friend
          </Button>
        </form>
        <div className="grid gap-2 sm:grid-cols-2">
          {friends.map((f) => {
            const balance = friendBalance(entries, f.id);
            return (
              <article
                key={f.id}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface p-3"
              >
                <span className="min-w-0 flex-1 break-words">{f.name}</span>
                <span className={balance >= 0 ? "text-primary" : "text-warning"}>
                  {rupees(balance)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete friend ${f.name}`}
                  onClick={() => {
                    setFriends((v) => v.filter((x) => x.id !== f.id));
                    if (friend === f.id) setFriend("");
                  }}
                >
                  <Trash2 />
                </Button>
              </article>
            );
          })}
        </div>
      </section>
      <section className="space-y-3">
        <h4 className="font-semibold">Add expense / pending amount</h4>
        <form
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const value = Number(amount);
            if (!Number.isFinite(value) || value <= 0 || !date) return;
            setEntries((v) => [
              {
                id: newId(),
                amount: Math.round(value * 100) / 100,
                category: category.trim(),
                type,
                friend,
                note: note.trim(),
                date,
                settled: false,
              },
              ...v,
            ]);
            setAmount("");
            setNote("");
          }}
        >
          <label className="space-y-1 text-sm">
            Amount ₹
            <Input
              aria-label="Amount ₹"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </label>
          <label className="space-y-1 text-sm">
            Category
            <Input
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
          </label>
          <label className="space-y-1 text-sm">
            Type
            <select
              aria-label="Type"
              className={selectClass}
              value={type}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "Expense" || v === "To Receive" || v === "To Pay") setType(v);
              }}
            >
              {["Expense", "To Receive", "To Pay"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            Friend
            <select
              aria-label="Friend"
              className={selectClass}
              value={friend}
              onChange={(e) => setFriend(e.target.value)}
            >
              <option value="">No friend</option>
              {friends.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            Note
            <Input aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            Date
            <Input
              aria-label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
          <Button type="submit">Add amount</Button>
        </form>
      </section>
      <section className="space-y-3">
        <h4 className="font-semibold">Transactions</h4>
        <ul className="space-y-2">
          {entries.map((e) => (
            <li
              key={e.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">
                  {rupees(e.amount)} · {e.category}
                </p>
                <p className="break-words text-xs text-muted-foreground">
                  {e.type} · {e.date}
                  {e.friend
                    ? ` · ${friends.find((f) => f.id === e.friend)?.name ?? "Removed friend"}`
                    : ""}
                  {e.note ? ` · ${e.note}` : ""}
                  {e.settled ? " · Settled" : ""}
                </p>
              </div>
              {e.type !== "Expense" && !e.settled && (
                <Button
                  variant="glass"
                  size="sm"
                  aria-label={`Mark ${e.note || e.category} settled`}
                  onClick={() =>
                    setEntries((v) => v.map((x) => (x.id === e.id ? { ...x, settled: true } : x)))
                  }
                >
                  <Check />
                  Mark Settled
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete amount ${e.note || e.category}`}
                onClick={() => setEntries((v) => v.filter((x) => x.id !== e.id))}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
        {!entries.length && <p className="text-sm text-muted-foreground">No transactions yet.</p>}
      </section>
    </section>
  );
}
