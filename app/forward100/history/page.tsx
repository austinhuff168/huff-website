import { loadOpportunities } from "../data/loadOpportunities";
import { loadPursuitDecisions } from "../data/loadPursuitDecisions";
import PursuitHistoryView from "./PursuitHistoryView";

export const dynamic = "force-dynamic";

export default async function PursuitHistoryPage() {
  const [opportunities, { decisions }] = await Promise.all([
    loadOpportunities(),
    loadPursuitDecisions(),
  ]);

  return (
    <PursuitHistoryView opportunities={opportunities} decisions={decisions} />
  );
}
