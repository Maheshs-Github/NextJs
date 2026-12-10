"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { LogOut, MessageCircle, Sparkles } from "lucide-react";

export default function Navbar() {
  const { data: session, status } = useSession();
  const username = session?.user?.username;

  return (
    <header className="sticky top-0 z-40 border-b border-violet-100/80 bg-[#fffdfb]/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link href="/" className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-700 text-white shadow-sm shadow-violet-900/20 transition group-hover:-rotate-6">
            <MessageCircle className="h-[18px] w-[18px]" />
          </span>
          <span className="text-base font-bold tracking-tight text-gray-950">Mystery Message<span className="text-violet-700">.</span></span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {status === "authenticated" ? (
            <>
              <span className="hidden items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-sm text-violet-900 sm:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                {username ? `@${username}` : "Your inbox"}
              </span>
              <Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-violet-50 hover:text-violet-800">Dashboard</Link>
              <button onClick={() => signOut()} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : status === "loading" ? (
            <span className="h-9 w-24 animate-pulse rounded-lg bg-gray-100" aria-label="Loading account" />
          ) : (
            <>
              <Link href="/sign-in" className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-violet-50 hover:text-violet-800">Sign in</Link>
              <Link href="/sign-up" className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-900/15 transition hover:bg-violet-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2">
                Get started <span aria-hidden="true">→</span>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
