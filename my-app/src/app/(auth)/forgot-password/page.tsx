"use client";

import { useState } from "react";
import axios, { AxiosError } from "axios";
import Link from "next/link";
import { Loader2 } from "lucide-react";

type ApiResult = { success: boolean; message: string };

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      if (!codeSent) {
        const result = await axios.post<ApiResult>("/api/forgot-password", {
          email,
        });
        setCodeSent(true);
        setMessage(result.data.message);
      } else {
        const result = await axios.post<ApiResult>("/api/reset-password", {
          email,
          code,
          password,
        });
        setMessage(result.data.message);
        window.location.assign("/sign-in");
      }
    } catch (caught) {
      const axiosError = caught as AxiosError<ApiResult>;
      setMessage(axiosError.response?.data.message ?? "Please try again.");
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative flex flex-1 w-full flex-col items-center justify-center overflow-hidden px-4 py-14 sm:px-6 sm:py-20">
      <div className="relative w-full max-w-md">
        <form
          onSubmit={submit}
          className="w-full space-y-5 rounded-[1.75rem] border border-white/80 bg-white/90 p-6 shadow-xl sm:p-9"
        >
          <div>
            <span className="mb-4 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-700">
              Account recovery
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-gray-950">
              Reset your password
            </h1>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              {codeSent
                ? "Enter the six-digit code from your email and choose a new password."
                : "We’ll email you a one-time reset code."}
            </p>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="email"
              className="text-sm font-medium text-gray-800"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={codeSent}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 disabled:bg-gray-100"
            />
          </div>

          {codeSent && (
            <>
              <div className="space-y-1">
                <label
                  htmlFor="code"
                  className="text-sm font-medium text-gray-800"
                >
                  Reset code
                </label>
                <input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, ""))
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-800"
                >
                  New password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                />
                <p className="text-xs text-gray-500">
                  Must be at least 6 characters.
                </p>
              </div>
            </>
          )}

          {message && (
            <p
              role="status"
              className={`text-sm ${error ? "text-red-600" : "text-gray-600"}`}
            >
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center rounded-lg bg-gray-950 px-4 py-2.5 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </>
            ) : codeSent ? (
              "Reset password"
            ) : (
              "Send reset code"
            )}
          </button>
          {codeSent && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setCodeSent(false);
                setMessage("");
                setCode("");
              }}
              className="w-full text-sm font-medium text-violet-700 hover:underline"
            >
              Use a different email
            </button>
          )}
          <p className="text-center text-sm text-gray-600">
            <Link
              href="/sign-in"
              className="font-medium text-blue-600 hover:underline"
            >
              Back to sign in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
