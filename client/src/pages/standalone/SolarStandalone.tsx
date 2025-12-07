import { SolarMonitor } from "@/components/widgets/solar-monitor";

export default function SolarStandalone() {
  return (
    <div data-testid="standalone-solar-page">
      <SolarMonitor standalone />
    </div>
  );
}
