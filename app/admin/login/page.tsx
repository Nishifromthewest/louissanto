import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/auth";
import { adminConfigured } from "@/lib/admin/session";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-xs flex-col justify-center">
      <p className="mb-8 text-center text-[0.75rem] font-medium uppercase tracking-[0.22em]">LOUISSANTO</p>
      {adminConfigured() ? (
        <LoginForm />
      ) : (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>The admin has no password yet.</p>
          <p className="text-muted">
            Open the file <code className="font-mono text-ink">.env.local</code> in the site folder, add a line like
            the one below with your own password (at least 10 characters), then stop and restart the site.
          </p>
          <pre className="overflow-x-auto border border-line bg-frame p-3 font-mono text-xs">ADMIN_PASSWORD=choose-a-long-password</pre>
        </div>
      )}
    </div>
  );
}
