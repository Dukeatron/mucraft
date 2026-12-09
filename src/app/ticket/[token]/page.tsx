import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";
import { TicketView } from "@/components/site/TicketView";
import { db } from "@/lib/server/db";
import { ticketByToken } from "@/db/registry";
import { displayTicketNumber, siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your ticket · MuCraft", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const viewport: Viewport = { themeColor: "#08060F" };

/** Confirmation (End). The token in the URL is the key; no phone or email is ever shown. */
export default async function TicketPage({ params }: PageProps<"/ticket/[token]">) {
  const { token } = await params;
  const t = await ticketByToken(await db(), token);
  if (!t) notFound();
  const first = t.name.split(" ")[0];
  return (
    <Dimension dim="end">
      <TopBar />
      <div className="t-page">
        <Link className="link-btn back" href="/">
          ← Back
        </Link>
        {t.status === "active" ? (
          <>
            <h1 className="h-display page-h">You&apos;re in, {first}!</h1>
            <p className="t-sub">Save this ticket. You&apos;ll show it at the entry.</p>
            <p className="t-sub2">You&apos;re one of {siteConfig.capacity} playing for ₹10,000.</p>
            <TicketView token={t.token} num={displayTicketNumber(t.ticket_number)} name={t.name} />
          </>
        ) : (
          <>
            <h1 className="h-display page-h">Ticket cancelled</h1>
            <p className="t-sub">This registration was cancelled by the organizers, so the spot has been freed.</p>
            <p className="t-sub2">Think this is a mistake? Message @mucraft.official on Instagram.</p>
          </>
        )}
      </div>
    </Dimension>
  );
}
