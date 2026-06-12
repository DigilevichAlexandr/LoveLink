"use client";

import { useState } from "react";
import { UserCard } from "@/components/UserCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import type { PublicUser, LikeResponse } from "@/types";
import { apiFetch, getErrorMessage } from "@/lib/api";

export default function SearchPage() {
  const [ageFrom, setAgeFrom] = useState("18");
  const [ageTo, setAgeTo] = useState("50");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSearched(true);
    setSelectedIndex(0);

    const params = new URLSearchParams();
    if (ageFrom) params.set("ageFrom", ageFrom);
    if (ageTo) params.set("ageTo", ageTo);
    if (gender) params.set("gender", gender);
    if (city) params.set("city", city);

    try {
      const data = await apiFetch<{ users: PublicUser[] }>(
        `/api/search?${params.toString()}`
      );
      setUsers(data.users);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(action: "like" | "skip") {
    const user = users[selectedIndex];
    if (!user || actionLoading) return;

    setActionLoading(true);
    try {
      await apiFetch<LikeResponse>("/api/likes", {
        method: "POST",
        body: JSON.stringify({ toUserId: user.id, action }),
      });
      setUsers((prev) => prev.filter((_, i) => i !== selectedIndex));
      if (selectedIndex >= users.length - 1) {
        setSelectedIndex(Math.max(0, selectedIndex - 1));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  const currentUser = users[selectedIndex];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-white">Поиск</h1>
      <p className="mb-6 text-sm text-zinc-500">
        Найдите людей по параметрам
      </p>

      <Card className="mb-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Возраст от"
              type="number"
              value={ageFrom}
              onChange={(e) => setAgeFrom(e.target.value)}
              min={18}
              max={100}
            />
            <Input
              label="Возраст до"
              type="number"
              value={ageTo}
              onChange={(e) => setAgeTo(e.target.value)}
              min={18}
              max={100}
            />
          </div>

          <Select
            label="Пол"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            options={[
              { value: "", label: "Любой" },
              { value: "MALE", label: "Мужской" },
              { value: "FEMALE", label: "Женский" },
              { value: "OTHER", label: "Другой" },
            ]}
          />

          <Input
            label="Город"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Москва"
          />

          <Button type="submit" loading={loading} className="w-full">
            Найти
          </Button>
        </form>
      </Card>

      {error && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {searched && !loading && (
        <>
          {currentUser ? (
            <UserCard
              user={currentUser}
              onLike={() => handleAction("like")}
              onSkip={() => handleAction("skip")}
              loading={actionLoading}
            />
          ) : (
            <div className="text-center text-zinc-500">
              <p>Никого не найдено по заданным критериям</p>
            </div>
          )}

          {users.length > 1 && (
            <div className="mt-4 flex justify-center gap-2">
              {users.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedIndex(i)}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    i === selectedIndex ? "bg-pink-500" : "bg-zinc-700"
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
