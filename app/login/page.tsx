import { LoginForm } from "@/components/auth/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams
}: {
  searchParams?: Promise<{
    next?: string | string[];
  }>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const nextPath = Array.isArray(resolvedSearchParams.next) ? resolvedSearchParams.next[0] : resolvedSearchParams.next;
  const safeNextPath = nextPath && nextPath.startsWith("/") ? nextPath : "/dashboard";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="absolute inset-0 page-grid opacity-40" />
      <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="absolute right-0 top-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative w-full max-w-5xl">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="glass-panel relative overflow-hidden rounded-3xl p-8 md:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent" />
            <div className="relative space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200">
                <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.9)]" />
                Self-hosted Docker control plane
              </div>
              <div className="space-y-4">
                <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
                  Home Server Control Tower
                </h1>
                <p className="max-w-xl text-base leading-7 text-slate-300 md:text-lg">
                  Monitor containers, inspect logs, surface alerts, and keep your homelab
                  looking polished enough for a product demo.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  ["Live metrics", "CPU, RAM, disk, uptime"],
                  ["Docker actions", "Start, stop, restart"],
                  ["Alerting", "Local JSON persistence"]
                ].map(([title, text]) => (
                  <div key={title} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-sm font-medium text-white">{title}</p>
                    <p className="mt-1 text-sm text-slate-400">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="glass-panel rounded-3xl p-6 md:p-8">
            <LoginForm nextPath={safeNextPath} />
          </section>
        </div>
      </div>
    </main>
  );
}
