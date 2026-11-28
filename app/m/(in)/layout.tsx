import { requireCandidate } from "@/lib/session";
import { MobileTabs } from "@/components/MobileTabs";

export const dynamic = "force-dynamic";

export default async function MobileLayout({ children }: { children: React.ReactNode }) {
  await requireCandidate();
  return (
    <div className="m-wrap">
      <div className="m-app">
        <div className="m-body">{children}</div>
        <MobileTabs />
      </div>
    </div>
  );
}
