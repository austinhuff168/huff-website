import { loadOpportunities } from "../data/loadOpportunities";
import OpportunitiesView from "./OpportunitiesView";

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage() {
  const opportunities = await loadOpportunities();

  return <OpportunitiesView opportunities={opportunities} />;
}
