import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-zinc-950 to-rose-600/10" />
      <div className="absolute -left-32 -top-32 h-64 w-64 rounded-full bg-pink-500/20 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-64 w-64 rounded-full bg-rose-600/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg shadow-pink-500/30">
          <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>

        <h1 className="mb-4 text-5xl font-bold tracking-tight md:text-6xl">
          <span className="bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
            LoveLink
          </span>
        </h1>

        <p className="mb-8 text-lg text-zinc-400 md:text-xl">
          Найди свою половинку среди тысяч интересных людей.
          Лайкай, общайся, встречайся.
        </p>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link href="/register">
            <Button size="lg">Начать знакомства</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="secondary">
              Войти
            </Button>
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { title: "Лента", desc: "Свайпай и находи интересных людей" },
            { title: "Совпадения", desc: "Общайся только при взаимном интересе" },
            { title: "Чат", desc: "Мгновенные сообщения в реальном времени" },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 backdrop-blur-sm"
            >
              <h3 className="mb-1 font-semibold text-pink-400">{feature.title}</h3>
              <p className="text-sm text-zinc-500">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
