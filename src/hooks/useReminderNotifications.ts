import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { listReminders } from "@/lib/api";

function playNotificationTone() {
  try {
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.value = 0.3;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.setValueAtTime(1000, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(1200, ctx.currentTime + 0.2);
    osc.connect(gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);

    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1000, ctx.currentTime + 0.5);
    osc2.frequency.setValueAtTime(1200, ctx.currentTime + 0.6);
    osc2.connect(gain);
    osc2.start(ctx.currentTime + 0.5);
    osc2.stop(ctx.currentTime + 0.9);
  } catch {
    // Audio not available
  }
}

function showNotification(title: string, body: string) {
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    new Notification(title, { body, icon: "/vite.svg" });
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then((p) => {
      if (p === "granted") {
        new Notification(title, { body, icon: "/vite.svg" });
      }
    });
  }
}

const NOTIFICATION_WINDOW_MS = 90_000; // remind if due within last 90s

export function useReminderNotifications() {
  const notifiedIds = useRef(new Set<string>());

  const { data: reminders = [] } = useQuery({
    queryKey: ["reminders"],
    queryFn: listReminders,
    refetchInterval: 30_000,
  });

  useEffect(() => {
    const now = Date.now();
    for (const r of reminders) {
      if (!r.due_at || r.completed) continue;
      if (notifiedIds.current.has(r.id)) continue;

      const dueMs = new Date(r.due_at).getTime();
      if (isNaN(dueMs)) continue;

      const diff = now - dueMs;
      if (diff >= 0 && diff <= NOTIFICATION_WINDOW_MS) {
        notifiedIds.current.add(r.id);
        showNotification("Reminder", r.content);
        playNotificationTone();
      }
    }
  }, [reminders]);
}
