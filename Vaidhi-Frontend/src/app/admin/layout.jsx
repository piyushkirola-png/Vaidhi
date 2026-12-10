"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminLayout({ children }) {
  const { user, authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.replace(user ? "/" : "/login?next=/admin");
    }
  }, [authLoading, user, router]);

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="fixed inset-0 z-[120] grid place-items-center bg-deep text-gold">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm text-lightgold">
            Verifying administrator access…
          </p>
        </div>
      </div>
    );
  }

  return (
    <AdminShell user={{ name: user.name, email: user.email, role: user.role }}>
      {children}
    </AdminShell>
  );
}
