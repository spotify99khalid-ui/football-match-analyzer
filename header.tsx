import Link from "next/link";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-flood-500 font-display text-lg font-black text-pitch-950">
            ك
          </span>
          <div className="leading-tight">
            <p className="font-display text-base font-bold">محلّل المباريات</p>
            <p className="text-[11px] text-muted-foreground">تحليل احترافي مدعوم بالبيانات</p>
          </div>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
