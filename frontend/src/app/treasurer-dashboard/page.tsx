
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

                // Step 1: Verify the logged-in user and role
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
                        setMessage("Could not verify your account. Please log in again.");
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

                // Step 2: Load monthly contribution analytics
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
            <div className="p-10 text-center">
                Loading dashboard...
            </div>
        );
    }

    if (message) {
        return (
            <div className="p-10 text-center text-red-600">
                {message}
                <div className="mt-4">
                    <button
                        onClick={() => router.replace("/login")}
                        className="rounded-lg bg-green-800 px-5 py-2 text-white"
                    >
                        Return to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="bg-green-900 px-6 py-5 text-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Treasurer Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-green-100">
                            Farmer Cooperative Contribution Manager
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-white px-4 py-2 font-semibold text-green-900 hover:bg-green-100"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">
                <section className="mb-8 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-slate-800">
                        Welcome, {profile?.full_name || "Treasurer"}
                    </h2>

                    <p className="mt-2 text-slate-600">
                        {profile?.email}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-green-700">
                        Account role: Treasurer
                    </p>
                </section>

                <h2 className="mb-5 text-xl font-bold text-slate-800">
                    Cooperative Management
                </h2>

                <div className="grid gap-5 md:grid-cols-2">
                    <button
                        onClick={() => router.push("/members")}
                        className="w-full rounded-xl bg-white p-6 text-left shadow transition hover:shadow-lg hover:ring-2 hover:ring-green-700"
                    >
                        <h3 className="font-bold text-green-800">
                            Manage Members
                        </h3>
                        <p className="mt-2 text-sm text-slate-600">
                            View and register cooperative members.
                        </p>
                    </button>

                    <section className="rounded-xl bg-white p-6 shadow">
                        <h3 className="font-bold text-green-800">
                            Manage Contributions
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            View and record member contributions.
                        </p>
                    </section>
                </div>

                <section className="mt-10 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-slate-800">
                        Monthly Contribution Analytics
                    </h2>

                    <p className="mt-2 text-sm text-slate-600">
                        Total contributions collected for each month.
                    </p>

                    {analyticsLoading ? (
                        <p className="mt-5 text-slate-500">
                            Loading monthly analytics...
                        </p>
                    ) : analyticsMessage ? (
                        <p className="mt-5 text-red-600">
                            {analyticsMessage}
                        </p>
                    ) : monthlyAnalytics.length === 0 ? (
                        <p className="mt-5 text-slate-500">
                            No monthly contribution records found.
                        </p>
                    ) : (
                        <div className="mt-5 overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b text-slate-600">
                                        <th className="px-4 py-3">
                                            Month
                                        </th>
                                        <th className="px-4 py-3">
                                            Total Contributions (RWF)
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {monthlyAnalytics.map((item) => (
                                        <tr
                                            key={item.month}
                                            className="border-b"
                                        >
                                            <td className="px-4 py-3">
                                                {item.month}
                                            </td>

                                            <td className="px-4 py-3 font-semibold text-green-800">
                                                {Number(
                                                    item.total
                                                ).toLocaleString("en-US")}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>

            <footer className="bg-slate-900 px-6 py-6 text-center text-white">
                <p className="font-semibold">Ashimwe Belyse</p>
                <p className="mt-1 text-sm text-slate-300">
                    Registration Number: 223008915
                </p>
            </footer>
        </div>
    );
}
