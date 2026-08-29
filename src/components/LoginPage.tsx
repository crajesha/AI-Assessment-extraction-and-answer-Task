"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { useAuthStore } from "@/lib/authStore";
import { TeacherIllustration } from "./TeacherIllustration";

export function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address to continue.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    setError(null);
    login(email.trim());
  };

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-veda-page-bg px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-veda-charcoal text-sm font-bold text-white">V</span>
            <span className="text-xl font-bold text-foreground">VedaAI</span>
          </div>
          <TeacherIllustration size={72} />
          <h1 className="mt-4 text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="mt-1 text-sm text-veda-muted">Sign in to your AI Teacher&apos;s Toolkit</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-veda-card-border bg-veda-card p-6 shadow-sm">
          <label className="mb-1 block text-xs font-semibold text-foreground">Email</label>
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-veda-card-border bg-[#f7f7f6] px-3 py-2.5">
            <Mail className="h-4 w-4 text-veda-muted" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teacher@school.edu"
              className="focus-ring w-full bg-transparent text-sm text-foreground outline-none placeholder:text-veda-muted"
              autoComplete="email"
            />
          </div>

          <label className="mb-1 block text-xs font-semibold text-foreground">Password</label>
          <div className="mb-2 flex items-center gap-2 rounded-xl border border-veda-card-border bg-[#f7f7f6] px-3 py-2.5">
            <Lock className="h-4 w-4 text-veda-muted" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="focus-ring w-full bg-transparent text-sm text-foreground outline-none placeholder:text-veda-muted"
              autoComplete="current-password"
            />
          </div>

          {error && <p className="mb-2 text-xs font-medium text-veda-red">{error}</p>}

          <button
            type="submit"
            className="focus-ring mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-veda-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Sign in
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-4 text-center text-xs text-veda-muted">
            Demo build — enter any email and a password (4+ characters) to continue. No account data leaves your browser.
          </p>
        </form>
      </div>
    </div>
  );
}
