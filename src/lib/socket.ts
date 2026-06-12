"use client";

import { io, Socket } from "socket.io-client";
import type { MessageItem } from "@/types";

let socket: Socket | null = null;

function getTokenFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/lovelink_token=([^;]+)/);
  return match ? match[1] : null;
}

export function getSocket(): Socket | null {
  if (typeof window === "undefined") return null;

  if (!socket) {
    const token = getTokenFromCookie();
    if (!token) return null;

    socket = io({
      path: "/api/socketio",
      auth: { token },
      autoConnect: true,
    });
  }

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function joinMatch(matchId: string) {
  const s = getSocket();
  s?.emit("join_match", matchId);
}

export function leaveMatch(matchId: string) {
  const s = getSocket();
  s?.emit("leave_match", matchId);
}

export function sendSocketMessage(matchId: string, text: string) {
  const s = getSocket();
  s?.emit("send_message", { matchId, text });
}

export function onNewMessage(
  callback: (message: MessageItem) => void
): () => void {
  const s = getSocket();
  if (!s) return () => {};

  s.on("new_message", callback);
  return () => {
    s.off("new_message", callback);
  };
}

export function onNewMatch(
  callback: (data: { matchId: string }) => void
): () => void {
  const s = getSocket();
  if (!s) return () => {};

  s.on("new_match", callback);
  return () => {
    s.off("new_match", callback);
  };
}

export function onMessageNotification(
  callback: (data: {
    matchId: string;
    message: MessageItem;
  }) => void
): () => void {
  const s = getSocket();
  if (!s) return () => {};

  s.on("message_notification", callback);
  return () => {
    s.off("message_notification", callback);
  };
}
