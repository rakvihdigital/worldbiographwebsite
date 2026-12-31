import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | WorldBiograph admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // There is no login yet. Replace this guard with a Supabase Auth session,
  // MFA and role check before any real record is shown here.
  if (process.env.NODE_ENV === "production" && process.env.ADMIN_PREVIEW !== "true") notFound();
  return <AdminShell>{children}</AdminShell>;
}
