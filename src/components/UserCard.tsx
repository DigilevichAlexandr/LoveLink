"use client";

import Image from "next/image";
import type { PublicUser } from "@/types";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { GENDER_LABELS } from "@/lib/constants";

interface UserCardProps {
  user: PublicUser;
  onLike: () => void;
  onSkip: () => void;
  loading?: boolean;
  showActions?: boolean;
}

export function UserCard({
  user,
  onLike,
  onSkip,
  loading = false,
  showActions = true,
}: UserCardProps) {
  const photo = user.avatar || user.photos?.[0]?.url;

  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/50">
      <div className="relative aspect-[3/4] bg-zinc-800">
        {photo ? (
          <Image
            src={photo}
            alt={user.name || "Фото"}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900">
            <svg
              className="h-24 w-24 text-zinc-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-20">
          <h2 className="text-2xl font-bold text-white">
            {user.name}
            {user.age && (
              <span className="font-normal text-zinc-300">, {user.age}</span>
            )}
          </h2>
          {user.city && (
            <p className="mt-1 flex items-center gap-1 text-sm text-zinc-300">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {user.city}
            </p>
          )}
          {user.gender && (
            <p className="mt-1 text-sm text-zinc-400">
              {GENDER_LABELS[user.gender]}
            </p>
          )}
        </div>
      </div>

      <div className="p-5">
        {user.bio && (
          <p className="mb-3 text-sm text-zinc-400 line-clamp-3">{user.bio}</p>
        )}

        {user.interests && user.interests.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {user.interests.map((interest) => (
              <Badge key={interest} variant="pink">
                {interest}
              </Badge>
            ))}
          </div>
        )}

        {showActions && (
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={onSkip}
              disabled={loading}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Пропустить
            </Button>
            <Button
              className="flex-1"
              onClick={onLike}
              loading={loading}
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              Лайк
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
