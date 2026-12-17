
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Farmer Cooperative Contribution Manager",
  description: "Manage cooperative members and contributions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
        <main className="flex-1">{children}</main>

        <footer className="bg-slate-900 px-6 py-6 text-center text-white">
          <p className="font-semibold">Ashimwe Belyse</p>
          <p className="mt-1 text-sm text-slate-300">
            Registration Number: 223008915
          </p>
        </footer>
      </body>
    </html>
  );
}
