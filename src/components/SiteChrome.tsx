import Link from "next/link";

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  return (
    <header
      className={`w-full border-b border-border ${solid ? "bg-card" : "bg-transparent"}`}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="text-[15px] font-semibold tracking-tight text-foreground">
          BuildYourStack
        </Link>
        <nav className="flex items-center gap-5 text-sm text-muted">
          <Link href="/build" className="transition-colors hover:text-foreground">
            Build
          </Link>
          <Link href="/upload" className="transition-colors hover:text-foreground">
            Upload
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-6 text-xs text-muted sm:px-8">
        <span>BuildYourStack</span>
        <span>Practical recommendations for professionals</span>
      </div>
    </footer>
  );
}
