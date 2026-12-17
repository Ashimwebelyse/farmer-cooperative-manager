
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const API_URL = "https://farmer-cooperative-manager.onrender.com";

type Contribution = {
    id: number;
    member: number;
    amount: string;
    month: string;
};

type Member = {
    id: number;
    name: string;
    phone: string;
    share: string;
};

type Statement = {
    member: Member;
    contributions: Contribution[];
    year: number;
    yearly_total: string;
    yearly_target: number;
    progress_percentage: number;
};

export default function MemberDashboard() {
    const router = useRouter();

    const [statement, setStatement] = useState<Statement | null>(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        async function loadStatement() {
            const supabase = createClient();

            try {
                const { data, error } = await supabase.auth.getSession();

                if (error || !data.session) {
                    router.replace("/login");
                    return;
                }

                const token = data.session.access_token;

                // Step 1: Verify the logged-in user's role.
                const profileResponse = await fetch(
                    `${API_URL}/api/me/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const profile = await profileResponse.json();

                if (!profileResponse.ok) {
                    setMessage(
                        profile.detail || "Could not verify your account."
                    );
                    setLoading(false);
                    return;
                }

                if (profile.role !== "member") {
                    router.replace(
                        profile.role === "treasurer"
                            ? "/treasurer-dashboard"
                            : "/login"
                    );
                    return;
                }

                // Step 2: Load this member's personal statement.
                const response = await fetch(
                    `${API_URL}/api/member/statement/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    setMessage(
                        result.detail ||
                        "Could not load your contribution statement."
                    );
                    setLoading(false);
                    return;
                }

                setStatement(result);
            } catch (error) {
                console.error("Member dashboard error:", error);
                setMessage("Could not connect to the backend.");
            } finally {
                setLoading(false);
            }
        }

        loadStatement();
    }, [router]);

    async function handleLogout() {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.replace("/login");
    }

    if (loading) {
        return (
            <div className="p-10 text-center">
                Loading your contribution statement...
            </div>
        );
    }

    if (message) {
        return (
            <div className="min-h-screen bg-slate-100 p-10 text-center">
                <p className="text-red-600">{message}</p>

                <button
                    onClick={handleLogout}
                    className="mt-5 rounded-lg bg-green-700 px-5 py-2 text-white"
                >
                    Logout
                </button>
            </div>
        );
    }

    if (!statement) {
        return null;
    }

    const total = Number(statement.yearly_total);
    const target = statement.yearly_target;
    const progress = Math.min(
        100,
        Math.max(0, statement.progress_percentage)
    );

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="bg-green-800 px-6 py-5 text-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Member Dashboard
                        </h1>

                        <p className="mt-1 text-sm text-green-100">
                            Farmer Cooperative Contribution Manager
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-white px-4 py-2 font-semibold text-green-800 hover:bg-green-100"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">
                <section className="mb-8 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-slate-800">
                        Welcome, {statement.member.name}
                    </h2>

                    <p className="mt-2 text-slate-600">
                        Cooperative Member ID: {statement.member.id}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-green-700">
                        Account role: Member
                    </p>
                </section>

                <section className="mb-8 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-slate-800">
                        Yearly Contribution Progress ({statement.year})
                    </h2>

                    <div className="mt-5 flex justify-between gap-4">
                        <div>
                            <p className="text-sm text-slate-500">
                                Total contributed
                            </p>

                            <p className="text-2xl font-bold text-green-800">
                                {total.toLocaleString()} RWF
                            </p>
                        </div>

                        <div className="text-right">
                            <p className="text-sm text-slate-500">
                                Yearly target
                            </p>

                            <p className="text-2xl font-bold text-slate-800">
                                {target.toLocaleString()} RWF
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 h-4 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                            className="h-full rounded-full bg-green-600 transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <p className="mt-2 text-sm font-semibold text-green-800">
                        {statement.progress_percentage}% completed
                    </p>
                </section>

                <section className="rounded-xl bg-white p-6 shadow">
                    <h2 className="mb-5 text-xl font-bold text-slate-800">
                        My Contribution History
                    </h2>

                    {statement.contributions.length === 0 ? (
                        <p className="text-slate-500">
                            No contributions have been recorded yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b bg-slate-50">
                                        <th className="p-3">Month</th>
                                        <th className="p-3">Amount</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {statement.contributions.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b"
                                        >
                                            <td className="p-3">
                                                {item.month}
                                            </td>

                                            <td className="p-3 font-semibold">
                                                {Number(item.amount).toLocaleString()} RWF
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
