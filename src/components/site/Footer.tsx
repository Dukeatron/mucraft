import Link from "next/link";
import { siteConfig } from "@/site.config";

export function Footer() {
  return (
    <footer>
      <div className="links">
        <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer">
          Instagram @{siteConfig.instagramHandle}
        </a>
        <Link href="/find">Lost your ticket?</Link>
      </div>
      <div className="links">
        <Link href="/terms">Terms</Link>
        <Link href="/terms#privacy">Privacy</Link>
      </div>
      <p className="fine">Questions? Contact {siteConfig.contact}.</p>
      <p className="disc">{siteConfig.disclaimer}</p>
    </footer>
  );
}
