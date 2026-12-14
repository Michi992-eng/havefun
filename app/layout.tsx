import type { Metadata } from "next";
import { Geist, Lora } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { FaShieldHeart } from "react-icons/fa6";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "./actions";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin", "cyrillic", "cyrillic-ext"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin", "cyrillic", "cyrillic-ext"] });

export const metadata: Metadata = {
  title: { default: "Ахлах сургуулийн вэбсайт", template: "%s · Ахлах сургууль" },
  description: "Тоглоом тоглож, сургуулийнхаа тэргүүлэгчдийн самбарт өрсөлдөөрэй",
};

async function UserNav() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <>
        <Link href="/login">Нэвтрэх</Link>
        <Link href="/signup" className="btn btn-sm">Бүртгүүлэх</Link>
      </>
    );
  }
  return (
    <>
      <span className="text-muted">{user.name} · {user.grade}</span>
      <form action={logout}>
        <button className="btn btn-sm btn-ghost">Гарах</button>
      </form>
    </>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${geist.variable} ${lora.variable} antialiased`}>
      <body className="min-h-screen">
        <header className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-5">
          <Link href="/" className="title flex items-center gap-2 text-xl">
            <FaShieldHeart aria-hidden /> Ахлах сургууль
          </Link>
          <nav className="flex gap-5 font-medium">
            <Link href="/">Тоглоомууд</Link>
            <Link href="/leaderboard">Тэргүүлэгчид</Link>
          </nav>
          <div className="ml-auto flex min-h-9 items-center gap-4 text-sm font-medium">
            <Suspense fallback={null}>
              <UserNav />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-5 pt-4 pb-16">{children}</main>
      </body>
    </html>
  );
}
