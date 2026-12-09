import Link from "next/link";
import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";

export default function NotFound() {
  return (
    <Dimension dim="end">
      <TopBar />
      <main className="page-pad">
        <h1 className="h-display page-h">Nothing spawned here.</h1>
        <div className="card px-box">
          <p style={{ marginTop: 0 }}>
            That page or ticket doesn&apos;t exist. If you lost your ticket, recover it with your college email and WhatsApp number.
          </p>
          <div style={{ display: "grid", gap: 18 }}>
            <Link className="btn" href="/find">
              Find my ticket
            </Link>
            <Link className="btn alt" href="/">
              Back to spawn
            </Link>
          </div>
        </div>
      </main>
    </Dimension>
  );
}
