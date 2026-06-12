"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { PhotoUpload } from "@/components/PhotoUpload";
import type { AuthUser } from "@/types";
import { apiFetch, getErrorMessage } from "@/lib/api";

export default function ProfilePage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("OTHER");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [interestsInput, setInterestsInput] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: AuthUser }>("/api/profile");
      setUser(data.user);
      setName(data.user.name || "");
      setAge(data.user.age?.toString() || "");
      setGender(data.user.gender || "OTHER");
      setCity(data.user.city || "");
      setBio(data.user.bio || "");
      setInterestsInput(data.user.interests?.join(", ") || "");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const interests = interestsInput
      .split(",")
      .map((i) => i.trim())
      .filter(Boolean);

    try {
      const data = await apiFetch<{ user: AuthUser }>("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          name,
          age: parseInt(age, 10),
          gender,
          city,
          bio,
          interests,
          avatar: user?.avatar,
        }),
      });
      setUser(data.user);
      setSuccess("Профиль сохранён!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Avatar src={user?.avatar} name={name} size="xl" />
        <div>
          <h1 className="text-2xl font-bold text-white">Мой профиль</h1>
          <p className="text-sm text-zinc-500">{user?.email}</p>
        </div>
      </div>

      <Card className="mb-6">
        <PhotoUpload
          photos={user?.photos || []}
          avatar={user?.avatar}
          onUpdate={loadProfile}
        />
      </Card>

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Имя"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Как вас зовут?"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Возраст"
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              min={18}
              max={100}
              required
            />
            <Select
              label="Пол"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              options={[
                { value: "MALE", label: "Мужской" },
                { value: "FEMALE", label: "Женский" },
                { value: "OTHER", label: "Другой" },
              ]}
            />
          </div>

          <Input
            label="Город"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Москва"
            required
          />

          <Textarea
            label="О себе"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Расскажите о себе..."
            maxLength={500}
          />

          <Input
            label="Интересы"
            value={interestsInput}
            onChange={(e) => setInterestsInput(e.target.value)}
            placeholder="Музыка, путешествия, спорт (через запятую)"
          />

          {error && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-400">
              {success}
            </p>
          )}

          <Button type="submit" loading={saving} className="w-full">
            Сохранить профиль
          </Button>
        </form>
      </Card>
    </div>
  );
}
