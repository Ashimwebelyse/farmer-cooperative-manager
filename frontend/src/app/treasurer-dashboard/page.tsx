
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
        async function loadDashboard() {
            const supabase = createClient();
            const { data } = await supabase.auth.getSession();

            if (!data.session) {
                router.replace("/login");
                return;
            }

            const token = data.session.access_token;

            try {
                // Verify Treasurer identity and role
                const response = await fetch(
                    "http://127.0.0.1:8000/api/me/",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    setMessage("Could not verify your account.");
                    setLoading(false);
                    return;
                }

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
                        "http://127.0.0.1:8000/api/analytics/monthly/",
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    if (!analyticsResponse.ok) {
                        setAnalyticsMessage(
                            "Could not load monthly analytics."
                        );
                    } else {
                        const analyticsResult =
                            await analyticsResponse.json();

                        setMonthlyAnalytics(analyticsResult);
                    }
                } catch {
                    setAnalyticsMessage(
                        "Could not connect to monthly analytics."
                    );
                }

                setAnalyticsLoading(false);
            } catch {
                setMessage("Could not connect to the backend.");
                setLoading(false);
                setAnalyticsLoading(false);
            }
        }

        loadDashboard();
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

                {/* Welcome Section */}
                <section className="mb-8 rounded-xl bg-white p-8 shadow">
                    <h2 className="text-3xl font-bold text-green-900 sm:text-4xl">
                        Welcome, {profile?.full_name || "Treasurer"}
                    </h2>

                    <p className="mt-3 text-lg text-slate-600 sm:text-xl">
                        {profile?.email}
                    </p>

                    <p className="mt-3 text-base font-semibold text-green-700 sm:text-lg">
                        Account role: Treasurer
                    </p>
                </section>

                <h2 className="mb-5 text-xl font-bold text-slate-800">
                    Cooperative Management
                </h2>

                <div className="grid gap-5 md:grid-cols-2">

                    {/* Manage Members Card */}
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

                    {/* Manage Contributions Card */}
                    <button
                        onClick={() => router.push("/contributions")}
                        className="w-full rounded-xl bg-white p-6 text-left shadow transition hover:shadow-lg hover:ring-2 hover:ring-green-700"
                    >
                        <h3 className="font-bold text-green-800">
                            Manage Contributions
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            View and record member contributions.
                        </p>
                    </button>

                </div>

                {/* Monthly Analytics */}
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
        </div>
    );
}
