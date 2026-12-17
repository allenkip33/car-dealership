"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function LoginForm() {
  const [state, action, busy] = useActionState(signIn, {});
  return (
    <form action={action} className="grid max-w-sm gap-5">
      <Input label="Password" name="password" type="password" autoComplete="current-password" required error={state.error} />
      <Button type="submit" disabled={busy}>Sign in</Button>
    </form>
  );
}
