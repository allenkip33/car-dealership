import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isStaff } from "@/lib/auth";

export default async function LoginPage() {
  if (await isStaff()) redirect("/admin");
  return (
    <>
      <h1 className="mb-8 text-4xl">Staff sign-in</h1>
      <LoginForm />
    </>
  );
}
