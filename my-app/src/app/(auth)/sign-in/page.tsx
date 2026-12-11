"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import type { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { signInSchema } from "@/src/schemas/signInSchema";
import { signIn } from "next-auth/react";
import { useState } from "react";

type SignInForm = z.infer<typeof signInSchema>;

export default function SignInPage() {
  const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
  

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { identifier: "", password: "" },
  });

  const onSubmit = async (data: SignInForm) => {
    try {
      const result = await signIn("credentials", {
        identifier: data.identifier,
        password: data.password,
        redirect: false,
        callbackUrl: "/dashboard",
      });
      if (!result?.ok || result.error) {
        if (result?.error === "CredentialsSignin") {
          toast.add({
            title: "Sign-in failed",
            description: "Invalid email or password.",
          });
        } else {
          toast.add({
            title: "Sign-in failed",
            description: result?.error ?? "Please try again.",
          });
        }
      } else {
        toast.add({
          title: "Sign-in successful",
          description: "You have successfully signed in.",
        });
        router.replace(result.url || "/dashboard");
        router.refresh();
      }
    } catch (error) {
      console.error("Sign-in error:", error);
    }
  };

  return (
    <main className="relative flex flex-1 w-full flex-col items-center justify-center overflow-hidden px-4 py-14 sm:px-6 sm:py-20">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-200/30 blur-3xl" />
      <div className="relative w-full max-w-md">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full space-y-5 rounded-[1.75rem] border border-white/80 bg-white/90 p-6 shadow-xl shadow-violet-950/[0.07] ring-1 ring-gray-900/[0.03] backdrop-blur sm:p-9"
          noValidate
        >
          <div>
            <span className="mb-4 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-700">
              Welcome back
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-gray-950">
              Sign in to your account
            </h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Enter your email or username and password.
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
              {...register("identifier")}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-950 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
            />
            {errors.identifier && (
              <p className="text-sm text-red-600">
                {errors.identifier.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="password"
              className="text-sm font-medium text-gray-800"
            >
              Password
            </label>
            <div className="relative">
            <input
              id="password"
              type={showPassword?"text":"password"}
              autoComplete="current-password"
              {...register("password")}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-950 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
            />
            {!showPassword ? (
                <Eye
                  className="absolute right-2 top-3 "
                  onClick={() => setShowPassword(!showPassword)}
                />
              ) : (
                <EyeOff
                  className="absolute right-2 top-3 "
                  onClick={() => setShowPassword(!showPassword)}
                />
              )}
            </div>
            {errors.password && (
              <p className="text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>
                    <div className="text-right text-sm">
            <a href="/forgot-password" className="font-medium text-blue-600 hover:underline">Forgot password?</a>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center rounded-lg bg-gray-950 px-4 py-2.5 font-medium text-white transition hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </>
            ) : (
              "Sign in"
            )}
          </button>

          <div className="text-center text-sm text-gray-600">
            Don’t have an account?{" "}
            <a
              href="/sign-up"
              className="font-medium text-blue-600 hover:underline"
            >
              Create one
            </a>
          </div>
        </form>
      </div>
    </main>
  );
}
