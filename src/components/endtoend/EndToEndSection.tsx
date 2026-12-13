import SectionBar from "../SectionBar";
import LeaderboardFooter from "../LeaderboardFooter";
import Voyage from "./Voyage";

export default function EndToEndSection() {
  return (
    <section className="viewport-section e2e-section" id="end-to-end">
      <div className="shell">
        <SectionBar mark="e2e" title="End to end" subtitle="Maritime digitalization" />

        <div className="e2e-main" data-breakable>
          <Voyage />
        </div>

        <LeaderboardFooter kind="monthly" />
      </div>
    </section>
  );
}
