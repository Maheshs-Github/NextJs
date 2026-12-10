"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OpenProfileForm() {
  const router = useRouter();
  const [profile, setProfile] = useState("");
  const [error, setError] = useState("");

  const openProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const value = profile.trim();
    let username = value;

    if (value.includes("/")) {
      try {
        const url = new URL(value, window.location.origin);
        const match = url.pathname.match(/^\/u\/([^/]+)\/?$/);
        if (!match) {
          setError("Enter a profile link in the format /u/username.");
          return;
        }
        username = decodeURIComponent(match[1]);
      } catch {
        setError("Enter a valid profile link or username.");
        return;
      }
    }

    if (!/^[a-zA-Z0-9_]{2,20}$/.test(username)) {
      setError("Enter a valid username or profile link.");
      return;
    }

    router.push(`/u/${encodeURIComponent(username)}`);
  };

  return (
    <form onSubmit={openProfile} className="max-w-2xl rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
      <label htmlFor="profile-link" className="block text-sm font-semibold text-gray-900">
        Send someone a message
      </label>
      <p className="mt-1 text-sm text-gray-600">
        Paste their profile link or enter their username to open their message form.
      </p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="profile-link"
          value={profile}
          onChange={(event) => setProfile(event.target.value)}
          placeholder="Profile link or username"
          autoComplete="url"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
        />
        <Button type="submit" disabled={!profile.trim()} className="gap-2">
          Open message form <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
    </form>
  );
}
