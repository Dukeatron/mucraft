import Link from "next/link";
import { Px } from "@/components/pixel/Px";

export function TopBar() {
  return (
    <header className="topbar">
      <Link href="/" aria-label="MuCraft home">
        <Px name="wordmark" w={138} h={33} className="wm" />
      </Link>
    </header>
  );
}
