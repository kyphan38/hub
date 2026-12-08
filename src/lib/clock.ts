// React 19 forbids Date.now() during render: the value changes per render. Read the time
// in one place, update it every minute, and expose it through useSyncExternalStore
// (same pattern as fina/src/lib/clock.ts).
import { useSyncExternalStore } from 'react';

const TICK_MS = 60_000;

let now = Date.now();
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

const clockStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    if (!timer) {
      timer = setInterval(() => {
        now = Date.now();
        listeners.forEach((l) => l());
      }, TICK_MS);
    }
    return () => {
      listeners.delete(fn);
      if (listeners.size === 0 && timer) {
        clearInterval(timer);
        timer = null;
      }
    };
  },
  get: () => now,
  // The server has no correct "now" for the client: 0 until hydration.
  getServer: () => 0,
};

/** Current time in ms, updated every minute; 0 during server render. */
export function useNow(): number {
  return useSyncExternalStore(clockStore.subscribe, clockStore.get, clockStore.getServer);
}
