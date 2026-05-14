"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, LockKeyhole, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm({ nextPath = "/dashboard" }: { nextPath?: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const safeNextPath = nextPath.startsWith("/") ? nextPath : "/dashboard";

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => {
        if (response.ok) {
          router.replace(safeNextPath);
        }
      })
      .catch(() => undefined);
  }, [router, safeNextPath]);

  return (
    <form
      className="space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
          });
          if (!response.ok) {
            setError("Invalid username or password.");
            return;
          }
          router.push(safeNextPath);
          router.refresh();
        } finally {
          setLoading(false);
        }
      }}
    >
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">
          <Shield className="h-3.5 w-3.5 text-cyan-300" />
          Local login
        </div>
        <h2 className="text-2xl font-semibold text-white">Sign in to your control tower</h2>
        <p className="text-sm text-slate-400">Use the admin credentials from your environment file.</p>
      </div>

      <div className="space-y-3">
        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Username</span>
          <Input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="admin" autoComplete="username" />
        </label>
        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Password</span>
          <Input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            type="password"
            autoComplete="current-password"
          />
        </label>
      </div>

      {error ? <p className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}

      <Button type="submit" variant="primary" className="w-full justify-center" disabled={loading}>
        <LockKeyhole className="h-4 w-4" />
        {loading ? "Signing in..." : "Enter dashboard"}
        {!loading ? <ArrowRight className="h-4 w-4" /> : null}
      </Button>

      <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-slate-400">
        Tip: if Docker is unavailable, the app automatically switches to a realistic demo mode.
      </div>
    </form>
  );
}
