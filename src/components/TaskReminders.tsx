import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Bell, Volume2, VolumeX } from "lucide-react";
import { usePersistentState } from "@/lib/storage";
import { useActivity } from "@/lib/activity";
import { SEED_TODOS, type Todo } from "@/lib/todos";
import {
  REMINDER_KEY,
  createReminder,
  firePop,
  isDue,
  remainingWindow,
  type ReminderMap,
} from "@/lib/reminders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
interface ReminderContext {
  reminders: ReminderMap;
  now: number;
  configure: (id: string, hours: number, minutes: number, pops: number) => void;
  test: (id: string) => void;
  stop: (id: string) => void;
}
const Context = createContext<ReminderContext | null>(null);
export function TaskReminderProvider({ children }: { children: ReactNode }) {
  const [reminders, setReminders, loaded] = usePersistentState<ReminderMap>(REMINDER_KEY, {});
  const [todos, setTodos, tasksLoaded] = usePersistentState<Todo[]>("todos", SEED_TODOS);
  const [sound, setSound] = usePersistentState("study:reminder-sound:v1", false);
  const [now, setNow] = useState(0);
  const [active, setActive] = useState<{ id: string; test: boolean } | null>(null);
  const { markActive } = useActivity();
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  const play = () => {
    if (!sound || !audio.current) return;
    const a = audio.current;
    void a
      .resume()
      .then(() => {
        const osc = a.createOscillator();
        const gain = a.createGain();
        osc.frequency.value = 740;
        gain.gain.setValueAtTime(0.08, a.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(a.destination);
        osc.start();
        osc.stop(a.currentTime + 0.4);
      })
      .catch(() => {});
  };
  useEffect(() => {
    if (!loaded || !tasksLoaded || active || !now) return;
    const task = todos.find((t) => {
      const r = reminders[t.id];
      return r && isDue(r, now, t.done);
    });
    if (!task) return;
    setReminders((v) => {
      const r = v[task.id];
      return r && isDue(r, now, task.done) ? { ...v, [task.id]: firePop(r, now) } : v;
    });
    setActive({ id: task.id, test: false });
    play();
    // sound and stored state are evaluated on every tick; one popup at a time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, loaded, tasksLoaded, todos, reminders, active]);
  const stop = (id: string) => {
    setReminders((v) => {
      const r = v[id];
      return r ? { ...v, [id]: { ...r, stopped: true } } : v;
    });
    setActive(null);
  };
  const task = todos.find((t) => t.id === active?.id);
  const dismiss = () => {
    if (active)
      setReminders((v) => {
        const r = v[active.id];
        return r ? { ...v, [active.id]: { ...r, nextAt: Date.now() + r.intervalMs } } : v;
      });
    setActive(null);
  };
  useEffect(() => {
    if (active && (!task || task.done)) setActive(null);
  }, [active, task]);
  return (
    <Context.Provider
      value={{
        reminders,
        now,
        configure: (id, h, m, p) => {
          const r = createReminder(Date.now(), h, m, p);
          setReminders((v) => ({ ...v, [id]: r }));
        },
        stop,
        test: (id) => {
          setActive({ id, test: true });
          play();
        },
      }}
    >
      {children}
      <Dialog
        open={!!active && !!task}
        onOpenChange={(open) => {
          if (!open) dismiss();
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="text-accent" />
              {active?.test ? "Test Pop" : "Task Reminder"}
            </DialogTitle>
            <DialogDescription>{task?.text}</DialogDescription>
          </DialogHeader>
          <div
            role="alert"
            className="rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm text-warning"
          >
            {active?.test ? "Test alert · scheduled pop count unchanged" : "Revision time"}
            {task && reminders[task.id] && <ReminderStatus id={task.id} />}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                if (!task) return;
                setTodos((v) => v.map((t) => (t.id === task.id ? { ...t, done: true } : t)));
                stop(task.id);
                markActive();
              }}
            >
              Mark Done
            </Button>
            <Button variant="glass" onClick={dismiss}>
              Snooze / Next Pop
            </Button>
            <Button variant="ghost" onClick={() => task && stop(task.id)}>
              Stop Reminders
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <div className="sr-only" aria-live="polite">
        {active ? `Reminder: ${task?.text ?? ""}` : ""}
      </div>
      <div className="fixed bottom-3 left-3 z-40">
        <Button
          size="icon"
          variant="glass"
          aria-label={sound ? "Mute reminders" : "Enable reminder sound"}
          title={sound ? "Mute reminders" : "Enable reminder sound"}
          onClick={() => {
            if (!audio.current) audio.current = new AudioContext();
            void audio.current.resume().catch(() => {});
            setSound((v) => !v);
          }}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </Button>
      </div>
    </Context.Provider>
  );
}
export function ReminderStatus({ id }: { id: string }) {
  const c = useContext(Context);
  const r = c?.reminders[id];
  if (!r || !c) return null;
  const state = r.stopped
    ? "Stopped"
    : r.pops >= r.maxPops
      ? "Complete"
      : c.now > r.endAt
        ? "Window ended"
        : `${remainingWindow(r, c.now)} left`;
  return (
    <p className="mt-1 font-mono text-xs text-muted-foreground">
      Pops: {r.pops} / {r.maxPops} · {state}
    </p>
  );
}
export function TaskReminderControl({ task }: { task: Todo }) {
  const c = useContext(Context);
  const [open, setOpen] = useState(false);
  const [hours, setHours] = useState("5");
  const [minutes, setMinutes] = useState("60");
  const [pops, setPops] = useState("5");
  const [error, setError] = useState("");
  if (!c) return null;
  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          disabled={task.done}
          onClick={() => {
            const r = c.reminders[task.id];
            if (r) {
              setHours(String(Math.max(1 / 60, (r.endAt - Date.now()) / 3_600_000).toFixed(2)));
              setMinutes(String(r.intervalMs / 60_000));
              setPops(String(r.maxPops));
            }
            setError("");
            setOpen(true);
          }}
        >
          <Bell />
          Custom Hour Reminder
        </Button>
        <ReminderStatus id={task.id} />
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Custom Hour Reminder</DialogTitle>
            <DialogDescription>{task.text}</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                c.configure(task.id, Number(hours), Number(minutes), Number(pops));
                setOpen(false);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Invalid reminder");
              }
            }}
          >
            <label className="block space-y-1 text-sm">
              Window (hours)
              <Input
                aria-label="Window (hours)"
                type="number"
                min="0.01"
                step="any"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                required
              />
            </label>
            <label className="block space-y-1 text-sm">
              Pop interval (minutes)
              <Input
                aria-label="Pop interval (minutes)"
                type="number"
                min="0.01"
                step="any"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                required
              />
            </label>
            <div className="flex gap-2">
              {[30, 60].map((m) => (
                <Button
                  key={m}
                  type="button"
                  variant="glass"
                  size="sm"
                  onClick={() => setMinutes(String(m))}
                >
                  {m === 60 ? "Every 1 hour" : "Every 30 minutes"}
                </Button>
              ))}
            </div>
            <label className="block space-y-1 text-sm">
              Total pops
              <Input
                aria-label="Total pops"
                type="number"
                min="1"
                step="1"
                value={pops}
                onChange={(e) => setPops(e.target.value)}
                required
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit">Start Reminders</Button>
              <Button
                type="button"
                variant="glass"
                onClick={() => {
                  setOpen(false);
                  setTimeout(() => c.test(task.id), 180);
                }}
              >
                Test Pop Now
              </Button>
              {c.reminders[task.id] && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    c.stop(task.id);
                    setOpen(false);
                  }}
                >
                  Stop Reminders
                </Button>
              )}
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
