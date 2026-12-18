
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Member = {
    id: number;
    name: string;
    phone: string;
    share: string | number;
};

export default function MembersPage() {
    const [members, setMembers] = useState<Member[]>([]);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [share, setShare] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const pageSize = 10;

    const totalPages = Math.ceil(totalCount / pageSize);

    async function getToken() {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        return data.session?.access_token;
    }

    async function loadMembers(page = 1) {
        setLoading(true);
        setError("");

        try {
            const token = await getToken();

            if (!token) {
                setError("Please log in to view members.");
                return;
            }

            const response = await fetch(
                `https://farmer-cooperative-manager.onrender.com/api/members/?page=${page}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                setError(
                    result.detail ||
                    result.message ||
                    "Could not load members. Please check your login."
                );
                return;
            }

            setMembers(result.results || []);
            setTotalCount(result.count || 0);
            setCurrentPage(page);

        } catch {
            setError("Could not connect to the backend. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMembers(1);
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
                return;
            }

            const response = await fetch(
                "https://farmer-cooperative-manager.onrender.com/api/members/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        name,
                        phone,
                        share: Number(share),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                setError(
                    typeof result === "object"
                        ? JSON.stringify(result)
                        : "Could not register member."
                );
                return;
            }

            setMessage("Member registered successfully!");

            setName("");
            setPhone("");
            setShare("");

            await loadMembers(1);

        } catch {
            setError("Could not connect to the backend.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="min-h-screen bg-slate-100 px-6 py-10">
            <div className="mx-auto max-w-6xl">

                <h1 className="text-3xl font-bold text-green-900">
                    Manage Members
                </h1>

                <p className="mt-2 text-slate-600">
                    View and register farmer cooperative members.
                </p>

                {/* Register New Member */}
                <section className="mt-8 rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-bold text-slate-800">
                        Register New Member
                    </h2>

                    <form onSubmit={handleSubmit} className="mt-5 grid gap-4">

                        <input
                            className="rounded-lg border p-3"
                            placeholder="Member full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <input
                            className="rounded-lg border p-3"
                            placeholder="Phone number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                        />

                        <input
                            className="rounded-lg border p-3"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Member share amount (RWF)"
                            value={share}
                            onChange={(e) => setShare(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
                        >
                            {saving ? "Registering..." : "Register Member"}
                        </button>
                    </form>

                    {message && (
                        <p className="mt-4 text-green-700">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="mt-4 break-words text-red-600">
                            {error}
                        </p>
                    )}
                </section>

                {/* Cooperative Members */}
                <section className="mt-8 rounded-xl bg-white p-6 shadow">

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-bold text-slate-800">
                            Cooperative Members
                        </h2>

                        <button
                            onClick={() => loadMembers(currentPage)}
                            disabled={loading}
                            className="rounded-lg border border-green-800 px-4 py-2 text-green-800 hover:bg-green-50 disabled:opacity-50"
                        >
                            {loading ? "Loading..." : "Refresh"}
                        </button>
                    </div>

                    {loading ? (
                        <p className="mt-5 text-slate-500">
                            Loading members...
                        </p>
                    ) : error ? (
                        <p className="mt-5 break-words text-red-600">
                            {error}
                        </p>
                    ) : members.length === 0 ? (
                        <p className="mt-5 text-slate-500">
                            No members found.
                        </p>
                    ) : (
                        <>
                            <div className="mt-5 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b bg-slate-50 text-slate-600">
                                            <th className="px-4 py-3">ID</th>
                                            <th className="px-4 py-3">Name</th>
                                            <th className="px-4 py-3">Phone</th>
                                            <th className="px-4 py-3">Share (RWF)</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {members.map((member) => (
                                            <tr
                                                key={member.id}
                                                className="border-b hover:bg-slate-50"
                                            >
                                                <td className="px-4 py-3">
                                                    {member.id}
                                                </td>

                                                <td className="px-4 py-3 font-medium text-slate-800">
                                                    {member.name}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {member.phone}
                                                </td>

                                                <td className="px-4 py-3 font-semibold text-green-800">
                                                    {Number(member.share).toLocaleString("en-US")}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-3">

                                <button
                                    onClick={() => loadMembers(currentPage - 1)}
                                    disabled={currentPage === 1 || loading}
                                    className="rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <p className="text-center text-sm text-slate-600">
                                    Page {currentPage} of {totalPages}
                                    {" "}({totalCount} members)
                                </p>

                                <button
                                    onClick={() => loadMembers(currentPage + 1)}
                                    disabled={currentPage >= totalPages || loading}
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
