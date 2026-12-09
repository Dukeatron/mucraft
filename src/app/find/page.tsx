import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";
import { FindForm } from "@/components/site/FindForm";

export const metadata: Metadata = { title: "Lost your ticket? · MuCraft", robots: { index: false } };
export const viewport: Viewport = { themeColor: "#08060F" };

export default function FindPage() {
  return (
    <Dimension dim="end">
      <TopBar />
      <main className="find">
        <Link className="link-btn back" href="/">
          ← Back
        </Link>
        <h1 className="h-display page-h">Lost your ticket?</h1>
        <FindForm />
      </main>
    </Dimension>
  );
}
