import React from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId, getDashboardPayload } from "@/lib/store";
import { AgronovaProvider } from "@/components/providers/AgronovaProvider";
import { AppShell } from "@/components/layout/AppShell";

export default async function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    redirect("/login");
  }
  const payload = getDashboardPayload(userId);
  if (!payload) {
    redirect("/login");
  }

  return (
    <AgronovaProvider initialData={payload}>
      <AppShell>{children}</AppShell>
    </AgronovaProvider>
  );
}
