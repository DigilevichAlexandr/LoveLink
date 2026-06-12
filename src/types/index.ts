import type { Gender } from "@prisma/client";

export interface PublicUser {
  id: string;
  name: string | null;
  age: number | null;
  gender: Gender | null;
  city: string | null;
  bio: string | null;
  interests: string[];
  avatar: string | null;
  photos?: { id: string; url: string }[];
}

export interface AuthUser extends PublicUser {
  email: string;
  isHidden: boolean;
  createdAt: string;
  updatedAt?: string;
  photos?: { id: string; url: string }[];
}

export interface MatchWithUser {
  id: string;
  createdAt: string;
  user: PublicUser;
  lastMessage?: {
    text: string;
    createdAt: string;
    senderId: string;
  } | null;
}

export interface MessageItem {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface LikeResponse {
  success: boolean;
  matched: boolean;
  matchId?: string;
}
