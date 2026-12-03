"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { logIn, signUp, type AuthState } from "./actions";

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginState, loginAction, loginPending] = useActionState<
    AuthState,
    FormData
  >(logIn, {});
  const [signupState, signupAction, signupPending] = useActionState<
    AuthState,
    FormData
  >(signUp, {});

  // The browser knows the user's time zone; the server does not.
  const timeZone = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "",
  );

  const isLogin = mode === "login";
  const state = isLogin ? loginState : signupState;
  const pending = isLogin ? loginPending : signupPending;

  return (
    <form
      action={isLogin ? loginAction : signupAction}
      className="flex w-full flex-col gap-4"
    >
      <input type="hidden" name="timeZone" value={timeZone} />
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-lg border border-line bg-surface px-3 py-2 text-base"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={isLogin ? undefined : 8}
          autoComplete={isLogin ? "current-password" : "new-password"}
          className="rounded-lg border border-line bg-surface px-3 py-2 text-base"
        />
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.message && <p className="text-sm text-muted">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-4 py-2 font-medium text-on-accent disabled:opacity-60"
      >
        {pending ? "One moment…" : isLogin ? "Log in" : "Create account"}
      </button>

      <button
        type="button"
        onClick={() => setMode(isLogin ? "signup" : "login")}
        className="text-sm text-muted underline underline-offset-4"
      >
        {isLogin
          ? "New here? Create an account"
          : "Already have an account? Log in"}
      </button>
    </form>
  );
}
