import type { Metadata } from "next";
import { AuthForm } from "@/app/components/auth-form";

export const metadata: Metadata = { title: "Нэвтрэх" };

export default function Page() {
  return <AuthForm mode="login" />;
}
