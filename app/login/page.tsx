"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Music2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    setLoading(false);
    if (!response.ok) {
      setError("The email or password is incorrect.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="grid min-h-[calc(100dvh-14rem)] place-items-center px-5 lg:min-h-[calc(100dvh-11rem)]">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-white/10 bg-card p-8 shadow-2xl">
        <div className="mb-8 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-black"><Music2 /></span><div><h1 className="text-xl font-bold">M Music Admin</h1><p className="text-sm text-zinc-500">Sign in to manage your collection</p></div></div>
        <label className="block text-sm font-medium">Email<input name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-lg border border-white/10 bg-black px-4 py-3 outline-none focus:border-accent" /></label>
        <label className="mt-4 block text-sm font-medium">Password<div className="mt-2 flex items-center rounded-lg border border-white/10 bg-black px-4 focus-within:border-accent"><LockKeyhole size={16} className="text-zinc-500" /><input name="password" type="password" required autoComplete="current-password" className="w-full bg-transparent px-3 py-3 outline-none" /></div></label>
        {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-accent py-3 font-semibold text-black disabled:opacity-50">{loading ? "Signing in..." : "Sign in"}</button>
      </form>
    </div>
  );
}
