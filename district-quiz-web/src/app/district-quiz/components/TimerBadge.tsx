'use client';

import { useEffect, useState } from 'react';

interface TimerBadgeProps {
  running: boolean;
  sessionKey: string;
}

export function formatMs(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}

export default function TimerBadge({ running, sessionKey }: TimerBadgeProps) {
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  useEffect(() => {
    setElapsedMs(0);
  }, [sessionKey]);

  useEffect(() => {
    if (!running) return;
    const started = Date.now() - elapsedMs;
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - started);
    }, 100);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, sessionKey]);

  return (
    <div className="rounded-2xl bg-slate-900 text-white p-4 shadow flex items-center justify-between">
      <span className="text-sm font-medium text-slate-300">Elapsed Time</span>
      <span className="font-mono text-2xl font-bold text-sky-300">
        {formatMs(elapsedMs)}
      </span>
    </div>
  );
}