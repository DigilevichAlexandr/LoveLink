"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChatWindow } from "@/components/ChatWindow";
import { Card } from "@/components/ui/Card";
import type { PublicUser } from "@/types";
import { apiFetch, getErrorMessage } from "@/lib/api";

export default function ChatPage() {
  const params = useParams();
  const matchId = params.matchId as string;

  const [currentUserId, setCurrentUserId] = useState("");
  const [otherUser, setOtherUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [meData, matchData] = await Promise.all([
          apiFetch<{ user: { id: string } }>("/api/auth/me"),
          apiFetch<{ match: { user: PublicUser } }>(
            `/api/matches/${matchId}`
          ),
        ]);

        setCurrentUserId(meData.user.id);
        setOtherUser(matchData.match.user);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [matchId]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !otherUser) {
    return (
      <div className="flex h-[40vh] flex-col items-center justify-center text-center">
        <p className="text-red-400">{error || "Чат не найден"}</p>
        <Link
          href="/matches"
          className="mt-4 text-sm text-pink-400 hover:text-pink-300"
        >
          Вернуться к совпадениям
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/matches"
        className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-300"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Назад
      </Link>

      <Card className="h-[calc(100vh-12rem)] overflow-hidden p-0 md:h-[calc(100vh-8rem)]">
        <ChatWindow
          matchId={matchId}
          currentUserId={currentUserId}
          otherUser={otherUser}
        />
      </Card>
    </div>
  );
}
