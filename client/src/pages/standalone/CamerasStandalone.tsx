import { CameraFeed } from "@/components/widgets/camera-feed";

export default function CamerasStandalone() {
  return (
    <div data-testid="standalone-cameras-page">
      <CameraFeed standalone />
    </div>
  );
}
