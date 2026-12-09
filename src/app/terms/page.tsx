import type { Metadata } from "next";
import Link from "next/link";
import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";
import { TermsContent } from "@/components/site/TermsContent";

export const metadata: Metadata = { title: "Terms & Conditions · MuCraft" };

export default function TermsPage() {
  return (
    <Dimension dim="overworld">
      <TopBar />
      <main className="page-pad">
        <Link className="link-btn back" href="/">
          ← Back
        </Link>
        <h1 className="h-display page-h">Terms &amp; Conditions</h1>
        <article className="card px-box terms-page">
          <TermsContent />
        </article>
      </main>
    </Dimension>
  );
}
