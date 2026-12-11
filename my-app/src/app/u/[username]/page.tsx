import { Suspense } from "react";
import MessageForm from "./MessageForm";

export default async function MessagePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <Suspense fallback={<main className="flex min-h-dvh items-center justify-center">Loading message form...</main>}>
      <MessageFormForUser params={params} />
    </Suspense>
  );
}

async function MessageFormForUser({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <MessageForm username={username} />;
}
