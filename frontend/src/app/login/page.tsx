
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";

type Role = "member" | "treasurer";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [role, setRole] = useState<Role>("member");
  const [showModal, setShowModal] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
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

      const response = await fetch(
        "https://farmer-cooperative-manager.onrender.com/api/me/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const profile = await response.json();

      if (!response.ok) {
        throw new Error(
          profile.detail || "Could not verify your account."
        );
      }

      if (profile.role !== role) {
        throw new Error(
          `This account is registered as ${profile.role}. Please select ${profile.role} and try again.`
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

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: registerError } =
        await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              role: role,
            },
          },
        });

      if (registerError) {
        throw new Error(registerError.message);
      }

      if (!data.user) {
        throw new Error("Account could not be created. Please try again.");
      }

      setSuccess(
        "Account created successfully. You can now sign in. If email confirmation is enabled, check your email first."
      );

      setShowModal(false);
      setPassword("");
      setConfirmPassword("");
      setFullName("");
      setPhone("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create your account."
      );
    } finally {
      setLoading(false);
    }
  }

  function openRegistration() {
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function closeRegistration() {
    setShowModal(false);
    setError("");
    setFullName("");
    setPhone("");
    setConfirmPassword("");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-5 py-10">

      <Image
        src="/farmers-welcome.png"
        alt="Farmers working together"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      <div className="absolute inset-0 bg-slate-950/65" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2">

        {/* WELCOME SECTION */}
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

        {/* LOGIN SECTION */}
        <div className="flex justify-center lg:justify-end">

          <div className="w-full max-w-md rounded-3xl border border-white/25 bg-white/15 p-8 shadow-2xl backdrop-blur-xl sm:p-10">

            <div className="mb-8 text-center">

              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-200">
                Secure Account Access
              </p>

              <h2 className="text-3xl font-bold text-white">
                Welcome Back
              </h2>

              <p className="mt-3 text-sm text-white/80">
                Sign in to your Farmer Cooperative account.
              </p>

            </div>

            {/* ROLE SELECTION */}
            <div className="mb-6">

              <label className="mb-3 block text-sm font-semibold text-white">
                Select Your Account Type
              </label>

              <div className="grid grid-cols-2 gap-3">

                <button
                  type="button"
                  onClick={() => setRole("member")}
                  className={`rounded-xl border px-4 py-3 font-semibold transition ${
                    role === "member"
                      ? "border-green-400 bg-green-600 text-white"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  Member
                </button>

                <button
                  type="button"
                  onClick={() => setRole("treasurer")}
                  className={`rounded-xl border px-4 py-3 font-semibold transition ${
                    role === "treasurer"
                      ? "border-green-400 bg-green-600 text-white"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  Treasurer
                </button>

              </div>
            </div>

            {/* LOGIN FORM */}
            <form onSubmit={handleLogin} className="space-y-5">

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

              {success && (
                <p className="rounded-xl border border-green-300/40 bg-green-500/20 p-3 text-sm text-white">
                  {success}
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

            {/* REGISTRATION LINK */}
            <div className="mt-8 border-t border-white/20 pt-6 text-center">

              <p className="text-sm text-white/80">
                New to the cooperative?
              </p>

              <button
                type="button"
                onClick={openRegistration}
                className="mt-2 font-bold text-green-200 transition hover:text-green-100 hover:underline"
              >
                Create Account
              </button>

            </div>

            <p className="mt-7 text-center text-xs text-white/70">
              Farmer Cooperative Management System
            </p>

          </div>
        </div>

      </div>

      {/* REGISTRATION MODAL */}
      {showModal && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 px-4 py-6 backdrop-blur-sm"
          onClick={closeRegistration}
        >

          <div
            className="relative my-auto w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              type="button"
              onClick={closeRegistration}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label="Close registration"
            >
              ✕
            </button>

            <div className="mb-7">

              <p className="text-sm font-bold uppercase tracking-widest text-green-700">
                Join Our Cooperative
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Create Account
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter your details to create your cooperative account.
              </p>

            </div>

            <form onSubmit={handleRegister} className="space-y-4">

              {/* ROLE */}
              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Account Type
                </label>

                <div className="grid grid-cols-2 gap-3">

                  <button
                    type="button"
                    onClick={() => setRole("member")}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
                      role === "member"
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Member
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("treasurer")}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
                      role === "treasurer"
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Treasurer
                  </button>

                </div>

              </div>

              {/* FULL NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* PHONE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="Enter your phone number"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm Password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Confirm your password"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-green-700 px-5 py-4 font-bold text-white shadow-lg transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

              <p className="text-center text-xs text-slate-500">
                Already have an account? Close this window and sign in.
              </p>

            </form>

          </div>
        </div>
      )}

      {/* REQUIRED FOOTER */}
      <footer className="absolute bottom-0 left-0 z-10 w-full bg-slate-900/90 px-6 py-4 text-center text-white">
        <p className="font-semibold">Ashimwe Belyse</p>
        <p className="mt-1 text-sm text-slate-300">
          Registration Number: 223008915
        </p>
      </footer>

    </main>
  );
}
