"use client";

import { BlockchainMonitor } from "@/app/components/widgets/blockchain-monitor";

export default function BlockchainStandalone() {
  return (
    <div data-testid="standalone-blockchain-page">
      <BlockchainMonitor standalone />
    </div>
  );
}
