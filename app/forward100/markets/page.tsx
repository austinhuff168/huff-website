import { loadOpportunities } from "../data/loadOpportunities";
import MarketsView from "./MarketsView";

export const dynamic = "force-dynamic";

export default async function MarketsPage() {
  const opportunities = await loadOpportunities();

  return <MarketsView opportunities={opportunities} />;
}