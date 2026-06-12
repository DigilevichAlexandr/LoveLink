"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "./ui/Avatar";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import type { MessageItem, PublicUser } from "@/types";
import { apiFetch, getErrorMessage } from "@/lib/api";
import {
  joinMatch,
  leaveMatch,
  onNewMessage,
  sendSocketMessage,
} from "@/lib/socket";

interface ChatWindowProps {
  matchId: string;
  currentUserId: string;
  otherUser: PublicUser;
}

export function ChatWindow({
  matchId,
  currentUserId,
  otherUser,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const data = await apiFetch<{ messages: MessageItem[] }>(
          `/api/messages/${matchId}`
        );
        setMessages(data.messages);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    loadMessages();
    joinMatch(matchId);

    const unsubscribe = onNewMessage((message) => {
      if (message.matchId === matchId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
      }
    });

    return () => {
      leaveMatch(matchId);
      unsubscribe();
    };
  }, [matchId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || sending) return;

    setSending(true);
    setError("");

    try {
      sendSocketMessage(matchId, text.trim());
      setText("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
        <Avatar src={otherUser.avatar} name={otherUser.name} size="md" />
        <div>
          <h2 className="font-semibold text-white">{otherUser.name}</h2>
          {otherUser.city && (
            <p className="text-xs text-zinc-500">{otherUser.city}</p>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-zinc-500">Начните общение!</p>
            <p className="mt-1 text-sm text-zinc-600">
              Напишите первое сообщение {otherUser.name}
            </p>
          </div>
        )}

        {messages.map((msg) => {
          const isOwn = msg.senderId === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                  isOwn
                    ? "rounded-br-md bg-gradient-to-r from-pink-500 to-rose-600 text-white"
                    : "rounded-bl-md bg-zinc-800 text-zinc-100"
                }`}
              >
                <p className="text-sm">{msg.text}</p>
                <p
                  className={`mt-1 text-[10px] ${
                    isOwn ? "text-pink-200" : "text-zinc-500"
                  }`}
                >
                  {new Date(msg.createdAt).toLocaleTimeString("ru-RU", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <p className="px-4 text-sm text-red-400">{error}</p>
      )}

      <form
        onSubmit={handleSend}
        className="flex gap-2 border-t border-zinc-800 p-4"
      >
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Напишите сообщение..."
          className="flex-1"
          maxLength={1000}
        />
        <Button type="submit" loading={sending} disabled={!text.trim()}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </Button>
      </form>
    </div>
  );
}
