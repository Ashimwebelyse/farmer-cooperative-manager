
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        throw new Error(loginError.message);
      }

      const token = data.session?.access_token;

      if (!token) {
        throw new Error("No login session found. Please try again.");
      }

      const response = await fetch("https://farmer-cooperative-manager.onrender.com/api/me/", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const profile = await response.json();

      if (!response.ok) {
        throw new Error(
          profile.detail || "Could not verify your account."
        );
      }

      if (profile.role === "treasurer") {
        router.push("/treasurer-dashboard");
      } else if (profile.role === "member") {
        router.push("/member-dashboard");
      } else {
        throw new Error("Your account does not have a valid role.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }


  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-900 px-5 py-10">

      {/* FULL-SCREEN ORIGINAL FARMER PHOTO */}
      <Image
        src="/farmers-welcome.png"
        alt="Farmers working together"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      {/* DARK OVERLAY */}
      <div className="absolute inset-0 bg-slate-950/45" />

      {/* MAIN CONTENT */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2">

        {/* WELCOME TEXT */}
        <div className="hidden max-w-xl text-white md:block">
          <p className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-semibold tracking-widest backdrop-blur-md">
            FARMER COOPERATIVE
          </p>

          <h1 className="text-5xl font-bold leading-tight lg:text-6xl">
            Growing Together.
            <br />
            Building a Better Future.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-white/85">
            A place where farmers come together to manage contributions,
            strengthen their cooperative and build a brighter future.
          </p>
        </div>

        {/* GLASS LOGIN FORM */}
        <div className="flex justify-center lg:justify-end">
          <div className="w-full max-w-md rounded-3xl border border-white/30 bg-white/15 p-8 shadow-2xl backdrop-blur-xl sm:p-10">

            <div className="mb-9 text-center">
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-200">
                Secure Account Access
              </p>

              <h2 className="text-3xl font-bold text-white">
                Welcome Back
              </h2>

              <p className="mt-3 text-sm leading-6 text-white/80">
                Sign in to your Farmer Cooperative account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">

              <div>
                <label className="mb-2 block text-sm font-semibold text-white">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-white/30 bg-white/15 px-4 py-3.5 text-white outline-none placeholder:text-white/60 focus:border-green-300 focus:ring-4 focus:ring-green-300/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-white">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/30 bg-white/15 px-4 py-3.5 text-white outline-none placeholder:text-white/60 focus:border-green-300 focus:ring-4 focus:ring-green-300/20"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-300/40 bg-red-500/20 p-3 text-sm text-white">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-green-600 px-5 py-4 font-bold text-white shadow-lg transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>

            <p className="mt-8 text-center text-xs text-white/70">
              Farmer Cooperative Management System
            </p>

          </div>
        </div>

      </div>
    </main>
  );

}
