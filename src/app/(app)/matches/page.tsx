"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import type { MatchWithUser } from "@/types";
import { apiFetch, getErrorMessage } from "@/lib/api";

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch<{ matches: MatchWithUser[] }>(
          "/api/matches"
        );
        setMatches(data.matches);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-white">Совпадения</h1>
      <p className="mb-6 text-sm text-zinc-500">
        Люди, которым вы тоже понравились
      </p>

      {error && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {matches.length === 0 ? (
        <div className="flex h-[40vh] flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
            <svg className="h-8 w-8 text-zinc-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-zinc-300">
            Пока нет совпадений
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Ставьте лайки в ленте — совпадения появятся здесь
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <Link key={match.id} href={`/chat/${match.id}`}>
              <Card className="flex items-center gap-4 transition-colors hover:border-pink-500/30 hover:bg-zinc-800/50">
                <Avatar
                  src={match.user.avatar}
                  name={match.user.name}
                  size="lg"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white">
                    {match.user.name}
                    {match.user.age && (
                      <span className="font-normal text-zinc-400">
                        , {match.user.age}
                      </span>
                    )}
                  </h3>
                  {match.user.city && (
                    <p className="text-sm text-zinc-500">{match.user.city}</p>
                  )}
                  {match.lastMessage && (
                    <p className="mt-1 truncate text-sm text-zinc-400">
                      {match.lastMessage.text}
                    </p>
                  )}
                </div>
                <div className="text-xs text-zinc-600">
                  {new Date(match.createdAt).toLocaleDateString("ru-RU")}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
