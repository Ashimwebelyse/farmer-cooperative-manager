
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Member = {
    id: number;
    name: string;
};

type Contribution = {
    id: number;
    member: number;
    amount: string;
    month: string;
};

export default function ContributionsPage() {
    const [members, setMembers] = useState<Member[]>([]);
    const [contributions, setContributions] = useState<Contribution[]>([]);

    const [member, setMember] = useState("");
    const [amount, setAmount] = useState("");
    const [month, setMonth] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    const pageSize = 10;
    const totalPages = Math.ceil(totalCount / pageSize);

    async function getToken() {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        return data.session?.access_token;
    }

    async function loadData(page = 1) {
        setLoading(true);
        setError("");

        try {
            const token = await getToken();

            if (!token) {
                setError("Please log in to view contributions.");
                setLoading(false);
                return;
            }

            const headers = {
                Authorization: `Bearer ${token}`,
            };

            const API_URL = "https://farmer-cooperative-manager.onrender.com";

            const [membersResponse, contributionsResponse] =
                await Promise.all([
                    fetch(`${API_URL}/api/members/`, {
                        headers,
                    }),
                    fetch(
                        `${API_URL}/api/contributions/?page=${page}`,
                        { headers }
                    ),
                ]);


            if (!membersResponse.ok || !contributionsResponse.ok) {
                setError("Could not load data. Please check your login.");
                setLoading(false);
                return;
            }

            const membersResult = await membersResponse.json();
            const contributionsResult =
                await contributionsResponse.json();

            setMembers(
                Array.isArray(membersResult)
                    ? membersResult
                    : membersResult.results || []
            );

            setContributions(
                Array.isArray(contributionsResult)
                    ? contributionsResult
                    : contributionsResult.results || []
            );

            setTotalCount(
                Array.isArray(contributionsResult)
                    ? contributionsResult.length
                    : contributionsResult.count || 0
            );

            setCurrentPage(page);
        } catch {
            setError("Could not connect to the backend.");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadData(1);
    }, []);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const token = await getToken();

            if (!token) {
                setError("Please log in first.");
                setSaving(false);
                return;
            }

            const response = await fetch(
                "https://farmer-cooperative-manager.onrender.com/api/analytics/monthly/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        member: Number(member),
                        amount: Number(amount),
                        month,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                setError(
                    typeof result === "object"
                        ? JSON.stringify(result)
                        : "Could not record contribution."
                );
                setSaving(false);
                return;
            }

            setMessage("Contribution recorded successfully!");
            setMember("");
            setAmount("");
            setMonth("");

            await loadData(1);
        } catch {
            setError("Could not connect to the backend.");
        }

        setSaving(false);
    }

    return (
        <main className="min-h-screen bg-slate-100 px-6 py-10">
            <div className="mx-auto max-w-6xl">
                <h1 className="text-3xl font-bold text-green-900">
                    Manage Contributions
                </h1>

                <p className="mt-2 text-slate-600">
                    View and record farmer cooperative contributions.
                </p>

                <section className="mt-8 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-slate-800">
                        Record New Contribution
                    </h2>

                    <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
                        <select
                            className="rounded-lg border p-3"
                            value={member}
                            onChange={(e) => setMember(e.target.value)}
                            required
                        >
                            <option value="">Select a member</option>

                            {members.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        <input
                            className="rounded-lg border p-3"
                            type="number"
                            min="10000"
                            step="0.01"
                            placeholder="Contribution amount (minimum 10,000 RWF)"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                        />

                        <input
                            className="rounded-lg border p-3"
                            type="month"
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            disabled={saving || members.length === 0}
                            className="rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
                        >
                            {saving ? "Recording..." : "Record Contribution"}
                        </button>
                    </form>

                    {message && (
                        <p className="mt-4 text-green-700">{message}</p>
                    )}

                    {error && (
                        <p className="mt-4 break-words text-red-600">
                            {error}
                        </p>
                    )}
                </section>

                <section className="mt-8 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-slate-800">
                        Contribution Records
                    </h2>

                    {loading ? (
                        <p className="mt-5 text-slate-500">
                            Loading contributions...
                        </p>
                    ) : error ? (
                        <p className="mt-5 break-words text-red-600">
                            {error}
                        </p>
                    ) : contributions.length === 0 ? (
                        <p className="mt-5 text-slate-500">
                            No contributions found.
                        </p>
                    ) : (
                        <>
                            <div className="mt-5 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b text-slate-600">
                                            <th className="px-4 py-3">ID</th>
                                            <th className="px-4 py-3">Member ID</th>
                                            <th className="px-4 py-3">Amount (RWF)</th>
                                            <th className="px-4 py-3">Month</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {contributions.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="border-b"
                                            >
                                                <td className="px-4 py-3">
                                                    {item.id}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {item.member}
                                                </td>

                                                <td className="px-4 py-3 font-semibold text-green-800">
                                                    {Number(
                                                        item.amount
                                                    ).toLocaleString("en-US")}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {item.month}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination Controls */}
                            <div className="mt-5 flex items-center justify-between">
                                <button
                                    onClick={() => loadData(currentPage - 1)}
                                    disabled={currentPage === 1 || loading}
                                    className="rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <p className="text-sm text-slate-600">
                                    Page {currentPage} of {totalPages}
                                    {" "}({totalCount} contributions)
                                </p>

                                <button
                                    onClick={() => loadData(currentPage + 1)}
                                    disabled={
                                        currentPage >= totalPages || loading
                                    }
                                    className="rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
