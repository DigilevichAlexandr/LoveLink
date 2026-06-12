"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { disconnectSocket } from "@/lib/socket";

export default function SettingsPage() {
  const router = useRouter();
  const [isHidden, setIsHidden] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch<{ user: { isHidden: boolean } }>(
          "/api/auth/me"
        );
        setIsHidden(data.user.isHidden);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleVisibilityToggle() {
    const newValue = !isHidden;
    try {
      await apiFetch("/api/settings/visibility", {
        method: "PUT",
        body: JSON.stringify({ isHidden: newValue }),
      });
      setIsHidden(newValue);
      setSuccess(newValue ? "Профиль скрыт" : "Профиль виден");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/api/settings/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setSuccess("Пароль успешно изменён");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    disconnectSocket();
    router.push("/login");
    router.refresh();
  }

  async function handleDeleteAccount() {
    try {
      await apiFetch("/api/settings/account", { method: "DELETE" });
      disconnectSocket();
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err));
      setShowDeleteConfirm(false);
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
      <h1 className="mb-6 text-2xl font-bold text-white">Настройки</h1>

      {error && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}
      {success && (
        <p className="mb-4 rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-400">
          {success}
        </p>
      )}

      <Card className="mb-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Видимость профиля
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-300">Скрыть профиль</p>
            <p className="text-xs text-zinc-500">
              Ваш профиль не будет показываться в ленте и поиске
            </p>
          </div>
          <button
            onClick={handleVisibilityToggle}
            className={`relative h-7 w-12 rounded-full transition-colors ${
              isHidden ? "bg-pink-500" : "bg-zinc-700"
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-transform ${
                isHidden ? "left-5" : "left-0.5"
              }`}
            />
          </button>
        </div>
      </Card>

      <Card className="mb-6">
        <h2 className="mb-4 text-lg font-semibold text-white">Смена пароля</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="Текущий пароль"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <Input
            label="Новый пароль"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
          />
          <Input
            label="Подтвердите новый пароль"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button type="submit" loading={saving} variant="secondary">
            Изменить пароль
          </Button>
        </form>
      </Card>

      <Card className="mb-6">
        <h2 className="mb-4 text-lg font-semibold text-white">Аккаунт</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="secondary" onClick={handleLogout}>
            Выйти
          </Button>
          {!showDeleteConfirm ? (
            <Button
              variant="danger"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Удалить аккаунт
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <p className="text-sm text-red-400">Вы уверены?</p>
              <Button variant="danger" onClick={handleDeleteAccount}>
                Да, удалить
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Отмена
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
