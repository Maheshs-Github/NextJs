import { Suspense } from "react";
import VerifyAccountForm from "./VerifyAccountForm";

export default async function VerifyAccountPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <Suspense fallback={<main className="flex min-h-dvh items-center justify-center">Loading verification form...</main>}>
      <VerificationForm params={params} />
    </Suspense>
  );
}

async function VerificationForm({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <VerifyAccountForm username={username} />;
}
