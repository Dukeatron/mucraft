import { Dimension } from "@/components/site/Dimension";
import { TopBar } from "@/components/site/TopBar";
import { Landing } from "@/components/site/Landing";
import { getCapacity } from "@/lib/server/state";

export const dynamic = "force-dynamic";

export default async function Home() {
  const snap = await getCapacity();
  const night = snap.state === "full" || snap.state === "closed";
  return (
    <Dimension dim="overworld" night={night}>
      <TopBar />
      <Landing initial={snap} />
    </Dimension>
  );
}
