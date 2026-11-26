import Link from "next/link";
import type { ReactNode } from "react";
import { AdminMenu } from "@/components/admin/menu";
import { TabBar } from "@/components/admin/tab-bar";
import { Logo } from "@/components/brand/logo";
import { requireAdmin } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-black/85 pt-safe backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between pr-2 pl-4">
          <Link href="/admin" className="flex min-h-11 items-center gap-3">
            <Logo className="w-16" />
            <span className="title-caps md:max-lg:hidden">Taller LP</span>
          </Link>
          <AdminMenu />
        </div>
      </header>
      <TabBar />
      <main className="mx-auto w-full max-w-5xl px-4 pt-5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:pb-16">
        {children}
      </main>
    </>
  );
}
