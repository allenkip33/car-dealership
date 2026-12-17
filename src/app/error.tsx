"use client";

import { Button } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl">This page couldn't load</h1>
      <p className="mb-8 mt-4">The problem is on our side. Try again in a minute.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
