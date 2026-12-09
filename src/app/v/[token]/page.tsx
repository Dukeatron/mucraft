import type { Metadata, Viewport } from "next";
import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";
import { CheckIn } from "@/components/site/CheckIn";
import { db } from "@/lib/server/db";
import { ticketByToken } from "@/db/registry";
import { isAdmin } from "@/lib/server/admin";
import { displayTicketNumber, siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ticket check · MuCraft", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const viewport: Viewport = { themeColor: "#08060F" };

const time = (d: Date) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Where the ticket QR points (SPEC §6.6). Public: validity only. Admin: + check-in. */
export default async function VerifyPage({ params }: PageProps<"/v/[token]">) {
  const { token } = await params;
  const [t, admin] = await Promise.all([ticketByToken(await db(), token), isAdmin()]);
  const valid = t?.status === "active";
  return (
    <Dimension dim="end">
      <TopBar />
      <main className="page-pad">
        <div className={`card px-box verify ${valid ? "ok" : "bad"}`}>
          <div className="verdict" aria-hidden="true">
            {valid ? "✓" : "✕"}
          </div>
          <h1 className="h-display">{!t ? "Ticket not found" : valid ? "Valid ticket" : "Ticket cancelled"}</h1>
          {t && (
            <dl>
              <div>
                <dt>PLAYER</dt>
                <dd className="num">
                  #{String(displayTicketNumber(t.ticket_number)).padStart(2, "0")} <small>/ {siteConfig.capacity}</small>
                </dd>
              </div>
              <div>
                <dt>NAME</dt>
                <dd>{t.name}</dd>
              </div>
              {t.mc_username && (
                <div>
                  <dt>IGN</dt>
                  <dd>{t.mc_username}</dd>
                </div>
              )}
              <div>
                <dt>CODE</dt>
                <dd>{t.code}</dd>
              </div>
              <div>
                <dt>STATUS</dt>
                <dd>{!valid ? "Cancelled" : t.checked_in_at ? `Checked in at ${time(t.checked_in_at)} IST` : "Active, not checked in yet"}</dd>
              </div>
            </dl>
          )}
          {admin && valid && t && <CheckIn id={t.id} initial={t.checked_in_at ? t.checked_in_at.toISOString() : null} />}
          {!admin && valid && <p className="fine-print">Organizers: log in at /admin to check people in from this page.</p>}
        </div>
      </main>
    </Dimension>
  );
}
