import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { allowedEmailDomains } from "@/site.config";
import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";
import { JoinForm } from "@/components/site/JoinForm";
import { Prize } from "@/components/pixel/Px";
import { getCapacity } from "@/lib/server/state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create your player · MuCraft", robots: { index: false } };
export const viewport: Viewport = { themeColor: "#1F0707" };

/** Details form (Nether). Only reachable while registration is open. */
export default async function JoinPage() {
  const snap = await getCapacity();
  if (snap.state !== "open" && snap.state !== "almost_full") redirect("/");
  const left = snap.capacity - snap.taken;
  return (
    <Dimension dim="nether">
      <TopBar />
      <main className="details">
        <Link className="link-btn back" href="/">
          ← Back
        </Link>
        <h1 className="h-display page-h">Create your player</h1>
        <p className="remind">
          <span className="amt">
            <Prize s={3} />
          </span>
          <span>cash prize</span>
          <span className="left">
            <b>{left}</b> spot{left === 1 ? "" : "s"} left
          </span>
        </p>
        <section id="form-section">
          <JoinForm allowedDomains={allowedEmailDomains} />
        </section>
      </main>
    </Dimension>
  );
}
