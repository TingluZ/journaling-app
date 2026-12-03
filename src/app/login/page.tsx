import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl">Welcome</h1>
        <p className="text-muted">Your journal and your day, in one place.</p>
      </div>
      <LoginForm />
    </main>
  );
}
