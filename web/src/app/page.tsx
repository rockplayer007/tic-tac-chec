import Link from "next/link";
import { ArrowRight, Castle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6f1e7] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint opacity-70" />
      <div className="pointer-events-none absolute -left-24 top-12 h-64 w-64 rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.35),_transparent_65%)] blur-3xl dark:bg-[radial-gradient(circle,_rgba(251,191,36,0.18),_transparent_65%)]" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,_rgba(52,211,153,0.25),_transparent_70%)] blur-3xl dark:bg-[radial-gradient(circle,_rgba(52,211,153,0.18),_transparent_70%)]" />

      <main className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-12 px-6 py-16 motion-safe:animate-[rise-in_0.7s_ease-out] md:px-10 md:py-20">
        <header className="flex flex-col gap-6">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-slate-600 dark:text-slate-300">
            <span className="h-[1px] w-10 bg-slate-400" />
            Experimental tabletop series
          </div>
          <h1 className="font-display text-4xl leading-tight md:text-6xl">
            Tic Tac Chec
            <span className="block text-2xl font-semibold text-slate-600 dark:text-slate-300 md:text-3xl">
              Chess energy, tic-tac pace.
            </span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg">
            A fast local duel on a 4x4 board. Place, reposition, and capture to
            align all four of your pieces. No accounts, no waiting rooms, just a
            clean tabletop.
          </p>
        </header>

        <section className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-slate-200/80 bg-white/80 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.35)] backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/70">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-display text-2xl">
                  Play local
                </CardTitle>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Two players, one device. Rules enforced by the engine.
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Castle className="h-6 w-6" aria-hidden />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="grid gap-3 text-sm text-slate-700 dark:text-slate-200 md:grid-cols-2">
                <div className="rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-3">
                  Place pieces freely until your third is down.
                </div>
                <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-3">
                  Then move and capture like chess to complete a line.
                </div>
              </div>
              <Button asChild className="w-full md:w-auto">
                <Link href="/play">
                  Play local
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 text-sm text-slate-600 shadow-sm dark:border-slate-700/60 dark:bg-slate-900/70 dark:text-slate-300">
              <div className="font-display text-lg text-slate-800 dark:text-slate-100">
                Coming later
              </div>
              <ul className="mt-3 space-y-2">
                <li>AI sparring partner</li>
                <li>Match history and stats</li>
                <li>Friends and async play</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 text-sm text-slate-600 shadow-sm dark:border-slate-700/60 dark:bg-slate-900/70 dark:text-slate-300">
              <div className="font-display text-lg text-slate-800 dark:text-slate-100">
                Engine first
              </div>
              <p className="mt-3">
                The rules are built as a pure TypeScript engine so every move is
                deterministic and testable.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
