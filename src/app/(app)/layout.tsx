import { Navbar } from "@/components/Navbar";
import { MatchNotification } from "@/components/MatchNotification";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <MatchNotification />
      <main className="md:ml-64">
        <div className="mx-auto max-w-4xl px-4 pb-24 pt-6 md:pb-8 md:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
