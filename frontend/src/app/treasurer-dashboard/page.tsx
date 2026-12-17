
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type UserProfile = {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
};

type MonthlyTotal = {
    month: string;
    total: string;
};

export default function TreasurerDashboard() {
    const router = useRouter();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [monthlyAnalytics, setMonthlyAnalytics] = useState<MonthlyTotal[]>([]);
    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [analyticsMessage, setAnalyticsMessage] = useState("");

    useEffect(() => {
        let active = true;

        async function loadDashboard() {
            const supabase = createClient();

            try {
                const { data, error } = await supabase.auth.getSession();

                if (error || !data.session) {
                    router.replace("/login");
                    return;
                }

                const token = data.session.access_token;

                // Verify logged-in user and role
                const response = await fetch(
                    "https://farmer-cooperative-manager.onrender.com/api/me/",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    if (active) {
                        setMessage(
                            "Could not verify your account. Please log in again."
                        );
                        setLoading(false);
                    }
                    return;
                }

                const result: UserProfile = await response.json();

                if (!active) return;

                if (result.role !== "treasurer") {
                    router.replace(
                        result.role === "member"
                            ? "/member-dashboard"
                            : "/login"
                    );
                    return;
                }

                setProfile(result);
                setLoading(false);

                // Load monthly contribution analytics
                try {
                    const analyticsResponse = await fetch(
                        "https://farmer-cooperative-manager.onrender.com/api/analytics/monthly/",
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    if (!analyticsResponse.ok) {
                        if (active) {
                            setAnalyticsMessage(
                                "Could not load monthly analytics."
                            );
                        }
                    } else {
                        const analyticsResult: MonthlyTotal[] =
                            await analyticsResponse.json();

                        if (active) {
                            setMonthlyAnalytics(analyticsResult);
                        }
                    }
                } catch {
                    if (active) {
                        setAnalyticsMessage(
                            "Could not connect to monthly analytics."
                        );
                    }
                }

                if (active) {
                    setAnalyticsLoading(false);
                }
            } catch {
                if (active) {
                    setMessage("Could not connect to the backend.");
                    setLoading(false);
                    setAnalyticsLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            active = false;
        };
    }, [router]);

    async function handleLogout() {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.replace("/login");
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-green-800 border-t-transparent" />
                    <p className="font-medium text-slate-600">
                        Loading Treasurer Dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (message) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
                    <div className="mb-4 text-4xl text-red-600">!</div>
                    <h2 className="text-xl font-bold text-slate-800">
                        Account Verification Failed
                    </h2>
                    <p className="mt-3 text-sm text-red-600">{message}</p>
                    <button
                        onClick={() => router.replace("/login")}
                        className="mt-6 rounded-lg bg-green-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                    >
                        Return to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 md:flex">

            {/* SIDEBAR */}
            <aside className="flex w-full flex-col bg-green-950 text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0">
                <div className="border-b border-green-800 px-6 py-7">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-700 text-2xl">
                            🌱
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-wide">
                                Farmer Coop
                            </h1>
                            <p className="text-xs text-green-200">
                                Contribution Manager
                            </p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-6">
                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-green-300">
                        Main Menu
                    </p>

                    <button
                        onClick={() => router.push("/treasurer-dashboard")}
                        className="mb-2 flex w-full items-center gap-3 rounded-lg bg-green-800 px-4 py-3 text-left text-sm font-semibold text-white"
                    >
                        <span className="text-lg">▦</span>
                        Dashboard
                    </button>

                    <button
                        onClick={() => router.push("/members")}
                        className="mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-green-100 transition hover:bg-green-900"
                    >
                        <span className="text-lg">♙</span>
                        Manage Members
                    </button>

                    <button
                        onClick={() => router.push("/contributions")}
                        className="mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-green-100 transition hover:bg-green-900"
                    >
                        <span className="text-lg">▤</span>
                        Manage Contributions
                    </button>
                </nav>

                <div className="border-t border-green-800 p-4">
                    <div className="mb-4 px-3">
                        <p className="text-sm font-semibold">
                            {profile?.full_name || "Treasurer"}
                        </p>
                        <p className="mt-1 break-all text-xs text-green-300">
                            {profile?.email}
                        </p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-green-400">
                            Treasurer Account
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-950 hover:text-white"
                    >
                        <span>↪</span>
                        Logout
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <div className="min-w-0 flex-1">

                {/* TOP HEADER */}
                <header className="border-b border-slate-200 bg-white px-6 py-5 md:px-10">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-green-700">
                                Cooperative Administration
                            </p>
                            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                                Treasurer Dashboard
                            </h2>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-semibold text-slate-800">
                                    {profile?.full_name || "Treasurer"}
                                </p>
                                <p className="text-xs text-slate-500">
                                    Administrator
                                </p>
                            </div>

                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 font-bold text-green-900">
                                {(profile?.full_name || "T")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-8 md:px-10">

                    {/* WELCOME SECTION */}
                    <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-green-950 to-green-800 p-7 text-white shadow-sm md:p-9">
                        <p className="text-sm font-medium text-green-200">
                            Welcome back
                        </p>

                        <h3 className="mt-2 text-2xl font-bold md:text-3xl">
                            {profile?.full_name || "Treasurer"}
                        </h3>

                        <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100">
                            Manage cooperative members, record monthly
                            contributions, and monitor the cooperative's
                            financial contribution records.
                        </p>

                        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-green-600 bg-green-900/50 px-4 py-2 text-xs font-semibold text-green-100">
                            <span className="h-2 w-2 rounded-full bg-green-400" />
                            Treasurer account verified
                        </div>
                    </section>

                    {/* MANAGEMENT SECTION */}
                    <section className="mb-10">
                        <div className="mb-5">
                            <h3 className="text-xl font-bold text-slate-900">
                                Cooperative Management
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Select an area to manage cooperative records.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">

                            {/* MEMBERS CARD */}
                            <button
                                onClick={() => router.push("/members")}
                                className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
                                        ♙
                                    </div>
                                    <span className="text-xl text-slate-400 transition group-hover:translate-x-1 group-hover:text-green-700">
                                        →
                                    </span>
                                </div>

                                <h4 className="mt-5 text-lg font-bold text-slate-900">
                                    Manage Members
                                </h4>

                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    View registered cooperative members and
                                    manage member information.
                                </p>

                                <p className="mt-5 text-sm font-semibold text-green-800">
                                    Open Members →
                                </p>
                            </button>

                            {/* CONTRIBUTIONS CARD */}
                            <button
                                onClick={() => router.push("/contributions")}
                                className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-2xl">
                                        ▤
                                    </div>
                                    <span className="text-xl text-slate-400 transition group-hover:translate-x-1 group-hover:text-green-700">
                                        →
                                    </span>
                                </div>

                                <h4 className="mt-5 text-lg font-bold text-slate-900">
                                    Manage Contributions
                                </h4>

                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    View contribution records and register
                                    members' monthly contributions.
                                </p>

                                <p className="mt-5 text-sm font-semibold text-green-800">
                                    Open Contributions →
                                </p>
                            </button>
                        </div>
                    </section>

                    {/* ANALYTICS SECTION */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-200 px-6 py-6 md:px-8">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">
                                        Monthly Contribution Analytics
                                    </h3>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Total contributions collected for each month.
                                    </p>
                                </div>

                                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
                                    Financial Overview
                                </span>
                            </div>
                        </div>

                        <div className="p-6 md:p-8">
                            {analyticsLoading ? (
                                <div className="py-10 text-center">
                                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-green-800 border-t-transparent" />
                                    <p className="text-sm text-slate-500">
                                        Loading monthly analytics...
                                    </p>
                                </div>
                            ) : analyticsMessage ? (
                                <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
                                    {analyticsMessage}
                                </div>
                            ) : monthlyAnalytics.length === 0 ? (
                                <div className="rounded-xl bg-slate-50 px-5 py-12 text-center">
                                    <p className="text-3xl">▤</p>
                                    <p className="mt-3 font-semibold text-slate-700">
                                        No contribution records yet
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Monthly analytics will appear here when
                                        contribution records are available.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[450px] text-left">
                                        <thead>
                                            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                                <th className="px-5 py-4 font-semibold">
                                                    Month
                                                </th>
                                                <th className="px-5 py-4 text-right font-semibold">
                                                    Total Contributions
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {monthlyAnalytics.map((item) => (
                                                <tr
                                                    key={item.month}
                                                    className="border-b border-slate-100 transition hover:bg-green-50/50"
                                                >
                                                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                                                        {item.month}
                                                    </td>

                                                    <td className="px-5 py-4 text-right text-sm font-bold text-green-800">
                                                        {Number(
                                                            item.total
                                                        ).toLocaleString("en-US")}{" "}
                                                        RWF
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* FOOTER */}
                    <footer className="mt-10 border-t border-slate-200 py-6 text-center">
                        <p className="font-semibold text-slate-800">
                            Ashimwe Belyse
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Registration Number: 223008915
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                            Farmer Cooperative Contribution Manager
                        </p>
                    </footer>
                </main>
            </div>
        </div>
    );
}
