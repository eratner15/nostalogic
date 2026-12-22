"use client";

import { useEffect, useState } from "react";

let health: Promise<boolean> | null = null;

/** True when the Worker has a model key. Ask and Remix stay hidden without one. */
export function useAi(): boolean {
  const [ai, setAi] = useState(false);
  useEffect(() => {
    let alive = true;
    health ??= fetch("/api/health").then((r) => (r.ok ? r.json() : null)).then((d) => Boolean(d?.ai)).catch(() => false);
    health.then((on) => { if (alive) setAi(on); });
    return () => { alive = false; };
  }, []);
  return ai;
}
