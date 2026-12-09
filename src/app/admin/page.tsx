import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin";
import { db } from "@/lib/server/db";
import { listRegistrations } from "@/db/registry";
import { displayTicketNumber, isBufferTicket } from "@/site.config";
import { AdminDashboard, type Row } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · MuCraft", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const rows: Row[] = (await listRegistrations(await db())).map((r) => ({
    id: r.id,
    num: displayTicketNumber(r.ticket_number),
    buffer: isBufferTicket(r.ticket_number),
    code: r.code,
    token: r.token,
    name: r.name,
    phone: r.phone_e164,
    email: r.email,
    mc: r.mc_username,
    status: r.status,
    createdAt: r.created_at.toISOString(),
    checkedInAt: r.checked_in_at ? r.checked_in_at.toISOString() : null,
    sharedIp: r.shared_ip,
  }));
  return <AdminDashboard initial={rows} />;
}
