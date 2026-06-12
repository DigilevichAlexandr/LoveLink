"use client";

import { useCallback, useEffect, useState } from "react";
import { UserCard } from "@/components/UserCard";
import { Button } from "@/components/ui/Button";
import type { PublicUser, LikeResponse } from "@/types";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { getSocket } from "@/lib/socket";

export default function FeedPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [matchAlert, setMatchAlert] = useState(false);

  const loadFeed = useCallback(async () => {
    try {
      const data = await apiFetch<{ users: PublicUser[] }>("/api/feed");
      setUsers(data.users);
      setCurrentIndex(0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
    getSocket();
  }, [loadFeed]);

  async function handleAction(action: "like" | "skip") {
    const currentUser = users[currentIndex];
    if (!currentUser || actionLoading) return;

    setActionLoading(true);
    setError("");

    try {
      const result = await apiFetch<LikeResponse>("/api/likes", {
        method: "POST",
        body: JSON.stringify({ toUserId: currentUser.id, action }),
      });

      if (result.matched) {
        setMatchAlert(true);
        setTimeout(() => setMatchAlert(false), 4000);

        const socket = getSocket();
        socket?.emit("match_notification", {
          userId: currentUser.id,
          matchId: result.matchId,
        });
      }

      setCurrentIndex((prev) => prev + 1);

      if (currentIndex >= users.length - 2) {
        await loadFeed();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
      </div>
    );
  }

  const currentUser = users[currentIndex];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white md:hidden">Лента</h1>
        <p className="text-sm text-zinc-500">
          Свайпайте вправо — лайк, влево — пропуск
        </p>
      </div>

      {matchAlert && (
        <div className="mb-4 rounded-2xl border border-pink-500/30 bg-pink-500/10 px-4 py-3 text-center">
          <p className="font-semibold text-pink-300">Это взаимная симпатия!</p>
          <p className="text-sm text-pink-400/80">
            Перейдите в раздел «Совпадения», чтобы начать общение
          </p>
        </div>
      )}

      {error && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {!currentUser ? (
        <div className="flex h-[50vh] flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
            <svg className="h-8 w-8 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-zinc-300">
            Анкеты закончились
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Загляните позже или воспользуйтесь поиском
          </p>
          <Button className="mt-4" onClick={loadFeed}>
            Обновить ленту
          </Button>
        </div>
      ) : (
        <UserCard
          user={currentUser}
          onLike={() => handleAction("like")}
          onSkip={() => handleAction("skip")}
          loading={actionLoading}
        />
      )}
    </div>
  );
}
