import type { Metadata } from "next";
import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Organizer login · MuCraft", robots: { index: false, follow: false } };

export default function AdminLogin() {
  return (
    <Dimension dim="end" footer={false}>
      <TopBar />
      <main className="page-pad">
        <h1 className="h-display page-h">Organizer login</h1>
        <LoginForm />
      </main>
    </Dimension>
  );
}
