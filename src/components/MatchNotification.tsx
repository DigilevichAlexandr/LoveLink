"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onNewMatch } from "@/lib/socket";

export function MatchNotification() {
  const [notification, setNotification] = useState<{
    matchId: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = onNewMatch((data) => {
      setNotification(data);
      setTimeout(() => setNotification(null), 5000);
    });
    return unsubscribe;
  }, []);

  if (!notification) return null;

  return (
    <div className="fixed right-4 top-4 z-[100] animate-in slide-in-from-top-2">
      <div className="flex items-center gap-3 rounded-2xl border border-pink-500/30 bg-zinc-900 px-5 py-4 shadow-2xl shadow-pink-500/10">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-rose-600">
          <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-white">Новое совпадение!</p>
          <p className="text-sm text-zinc-400">Кто-то тоже поставил вам лайк</p>
        </div>
        <Link
          href={`/chat/${notification.matchId}`}
          className="ml-2 rounded-lg bg-pink-500/20 px-3 py-1.5 text-sm font-medium text-pink-300 hover:bg-pink-500/30"
        >
          Написать
        </Link>
        <button
          onClick={() => setNotification(null)}
          className="text-zinc-500 hover:text-zinc-300"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
