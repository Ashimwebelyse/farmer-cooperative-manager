
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export default async function SupabaseTestPage() {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("members")
        .select("*")
        .limit(5);

    return (
        <main className="min-h-screen p-10 bg-gray-50">
            <h1 className="text-2xl font-bold mb-4">
                Supabase Connection Test
            </h1>

            {error ? (
                <p className="text-red-600">
                    Connection response: {error.message}
                </p>
            ) : (
                <div>
                    <p className="text-green-700 font-semibold">
                        Supabase connection successful!
                    </p>
                    <pre className="mt-4 bg-white p-4 rounded">
                        {JSON.stringify(data, null, 2)}
                    </pre>
                </div>
            )}
        </main>
    );
}
