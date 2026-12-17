
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type UserProfile = {
    id: string;
    email: string;
    full_name: string;
    role: string;
};

export default function DashboardPage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadProfile() {
            try {
                const supabase = createClient();

                const { data: { session } } =
                    await supabase.auth.getSession();

                if (!session) {
                    window.location.href = "/login";
                    return;
                }

                const response = await fetch(
                    "https://farmer-cooperative-manager.onrender.com/api/analytics/monthly/",
                    {
                        headers: {
                            Authorization: `Bearer ${session.access_token}`,
                        },
                    }
                );

                if (response.status === 401) {
                    window.location.href = "/login";
                    return;
                }

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.detail || "Could not load your profile."
                    );
                }

                if (active) {
                    setProfile(result);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Could not connect to the server."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    async function handleLogout() {
        const supabase = createClient();
        const { error } = await supabase.auth.signOut();

        if (error) {
            setError(error.message);
            return;
        }

        window.location.href = "/login";
    }

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Dashboard Header */}
            <header className="bg-green-900 px-6 py-6 text-white shadow-lg">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold text-green-300">
                            🌱 FARMER COOPERATIVE
                        </p>

                        <h1 className="mt-2 text-2xl font-bold md:text-3xl">
                            Cooperative Dashboard
                        </h1>

                        <p className="mt-1 text-sm text-green-100">
                            Farmer Cooperative Contribution Manager
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg border border-green-300 px-5 py-2 font-semibold text-white transition hover:bg-green-800"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">

                {/* Welcome Section */}
                <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm md:p-8">
                    {loading ? (
                        <p className="text-slate-500">
                            Loading your account information...
                        </p>
                    ) : error ? (
                        <div className="rounded-lg bg-red-50 p-4 text-red-700">
                            {error}
                        </div>
                    ) : (
                        <>
                            <p className="text-sm font-semibold uppercase tracking-wide text-green-700">
                                Welcome back
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                {profile?.full_name || "Cooperative Member"}
                            </h2>

                            <p className="mt-2 text-slate-500">
                                {profile?.email}
                            </p>

                            <div className="mt-4">
                                <span className="inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-semibold capitalize text-green-800">
                                    {profile?.role}
                                </span>
                            </div>
                        </>
                    )}
                </section>

                {/* Overview */}
                <section>
                    <div className="mb-5">
                        <h2 className="text-xl font-bold text-slate-800">
                            Cooperative Overview
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            A quick summary of cooperative activities.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">

                        <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold text-slate-600">
                                    Total Members
                                </p>
                                <span className="text-2xl">👥</span>
                            </div>

                            <h3 className="mt-5 text-3xl font-bold text-green-800">
                                0
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Registered cooperative members
                            </p>
                        </div>

                        <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold text-slate-600">
                                    Total Contributions
                                </p>
                                <span className="text-2xl">💰</span>
                            </div>

                            <h3 className="mt-5 text-3xl font-bold text-amber-600">
                                0 RWF
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Contributions recorded
                            </p>
                        </div>

                        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold text-slate-600">
                                    This Month
                                </p>
                                <span className="text-2xl">📅</span>
                            </div>

                            <h3 className="mt-5 text-3xl font-bold text-blue-700">
                                0 RWF
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Contributions for the current month
                            </p>
                        </div>

                    </div>
                </section>

                {/* Quick Actions */}
                <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm md:p-8">
                    <h2 className="text-xl font-bold text-slate-800">
                        Quick Actions
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Access important cooperative management activities.
                    </p>

                    <div className="mt-6 grid gap-4 md:grid-cols-3">

                        <a
                            href="/members"
                            className="rounded-xl border border-green-200 p-5 transition hover:border-green-600 hover:bg-green-50"
                        >
                            <span className="text-3xl">👥</span>
                            <h3 className="mt-3 font-bold text-green-800">
                                View Members
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Access cooperative member records.
                            </p>
                        </a>

                        <a
                            href="/contributions"
                            className="rounded-xl border border-amber-200 p-5 transition hover:border-amber-500 hover:bg-amber-50"
                        >
                            <span className="text-3xl">💳</span>
                            <h3 className="mt-3 font-bold text-amber-700">
                                Manage Contributions
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Record and review member contributions.
                            </p>
                        </a>

                        <a
                            href="/reports"
                            className="rounded-xl border border-blue-200 p-5 transition hover:border-blue-500 hover:bg-blue-50"
                        >
                            <span className="text-3xl">📊</span>
                            <h3 className="mt-3 font-bold text-blue-700">
                                View Reports
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Review cooperative performance.
                            </p>
                        </a>

                    </div>
                </section>

            </main>
        </div>
    );
}
