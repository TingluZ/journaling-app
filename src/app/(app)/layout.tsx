import Link from "next/link";
import { logOut } from "../login/actions";

// Shared frame for every signed-in page.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col">
      <nav className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 pt-6 text-sm">
        <div className="flex gap-5">
          <Link href="/" className="text-muted hover:text-foreground">
            Today
          </Link>
          <Link href="/journal" className="text-muted hover:text-foreground">
            Journal
          </Link>
        </div>
        <form action={logOut}>
          <button className="text-muted hover:text-foreground">Log out</button>
        </form>
      </nav>
      {children}
    </div>
  );
}
