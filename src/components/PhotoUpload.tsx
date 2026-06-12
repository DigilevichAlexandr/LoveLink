"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Button } from "./ui/Button";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { MAX_PHOTOS } from "@/lib/constants";

interface Photo {
  id: string;
  url: string;
}

interface PhotoUploadProps {
  photos: Photo[];
  avatar?: string | null;
  onUpdate: () => void;
}

export function PhotoUpload({ photos, avatar, onUpdate }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("photo", file);
      formData.append("setAsAvatar", String(photos.length === 0));

      await apiFetch("/api/profile/photos", {
        method: "POST",
        body: formData,
      });

      onUpdate();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleDelete(photoId: string) {
    try {
      await apiFetch("/api/profile/photos", {
        method: "DELETE",
        body: JSON.stringify({ photoId }),
      });
      onUpdate();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleSetAvatar(url: string) {
    try {
      await apiFetch("/api/profile/avatar", {
        method: "PUT",
        body: JSON.stringify({ avatar: url }),
      });
      onUpdate();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-zinc-300">
          Фотографии ({photos.length}/{MAX_PHOTOS})
        </h3>
        {photos.length < MAX_PHOTOS && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => inputRef.current?.click()}
            loading={uploading}
          >
            Добавить фото
          </Button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleUpload}
      />

      {error && <p className="mb-3 text-sm text-red-400">{error}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className={`group relative aspect-square overflow-hidden rounded-xl border-2 ${
              avatar === photo.url
                ? "border-pink-500"
                : "border-zinc-700"
            }`}
          >
            <Image
              src={photo.url}
              alt="Фото"
              fill
              className="object-cover"
            />
            {avatar === photo.url && (
              <span className="absolute left-1 top-1 rounded bg-pink-500 px-1.5 py-0.5 text-[10px] font-medium text-white">
                Аватар
              </span>
            )}
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
              {avatar !== photo.url && (
                <button
                  onClick={() => handleSetAvatar(photo.url)}
                  className="rounded-lg bg-zinc-800 px-2 py-1 text-xs text-white hover:bg-zinc-700"
                >
                  Аватар
                </button>
              )}
              <button
                onClick={() => handleDelete(photo.id)}
                className="rounded-lg bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
              >
                Удалить
              </button>
            </div>
          </div>
        ))}

        {photos.length === 0 && (
          <button
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-700 text-zinc-500 transition-colors hover:border-pink-500 hover:text-pink-400"
          >
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
            <span className="mt-1 text-xs">Добавить</span>
          </button>
        )}
      </div>
    </div>
  );
}
