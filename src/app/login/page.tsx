"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "../../actions";
import { ChevronRightIcon, FoundationEmblemSvg } from "../../components/svg/icons";

export default function LoginPage() {
  const router = useRouter();
  const [passphrase, setPassphrase] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await loginAction(passphrase);
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        setError(res.error || "Passphrase did not match.");
      }
    });
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 animate-page">
      <div className="w-full max-w-[360px] text-center space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div style={{ color: "var(--text)" }}>
            <FoundationEmblemSvg size={72} />
          </div>
          <h1 className="text-display">Foundation</h1>
          <p className="text-caption" style={{ color: "var(--text-2)" }}>
            The Foundation Season · 2026
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative flex items-center">
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Enter your passphrase"
              aria-label="Enter your passphrase"
              autoFocus
              disabled={isPending}
              className="w-full h-[52px] pl-6 pr-12 r-pill surface text-center text-body placeholder:text-[var(--text-3)] border-0"
              style={{ color: "var(--text)" }}
            />
            <button
              type="submit"
              disabled={isPending || !passphrase.trim()}
              aria-label="Sign in"
              className="absolute right-2 h-9 w-9 r-pill flex items-center justify-center pressable cursor-pointer disabled:opacity-30"
              style={{
                backgroundColor: "var(--text)",
                color: "var(--ink-inverse)",
              }}
            >
              <ChevronRightIcon size={18} />
            </button>
          </div>
          {error && (
            <p className="text-caption animate-page" style={{ color: "var(--text-2)" }}>
              {error}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
