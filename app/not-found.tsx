import Link from "next/link";
import { Crow } from "@/components/icons";
export default function NotFound() {
  return (
    <div className="m-wrap" style={{ alignItems: "center" }}>
      <div className="col gap12" style={{ alignItems: "center", textAlign: "center" }}>
        <Crow size={56} />
        <h1>Nothing here</h1>
        <p className="muted">That page or record does not exist.</p>
        <Link className="btn" href="/">Back to KRAAI</Link>
      </div>
    </div>
  );
}
