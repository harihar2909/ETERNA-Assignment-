/**
 * src/app/page.tsx
 *
 * The main entry point for the Token Discovery feature.
 */
"use client";

import { TokenDiscoveryTable } from '@/components/features/TokenDiscoveryTable';
import { useAxiomData } from '@/hooks/useAxiomData';

// Component that runs the data hook and renders the UI
function AxiomPulsePage() {
  // Runs the mock data fetching and WebSocket logic
  useAxiomData();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <TokenDiscoveryTable />
    </div>
  );
}

export default AxiomPulsePage;