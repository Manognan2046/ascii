import { AsciiStage } from "./components/ascii-cam/AsciiStage";
import { CameraControls } from "./components/ascii-cam/CameraControls";
import { TopBar } from "./components/ascii-cam/TopBar";
import { useAsciiCamera } from "./components/ascii-cam/useAsciiCamera";

export default function App() {
  const { videoRef, canvasRef, preRef, ready, error, flip, capture } = useAsciiCamera();

  return (
    <main className="fixed inset-0 overflow-hidden bg-black text-white">
      <h1 className="sr-only">ASCII Camera</h1>
      <AsciiStage videoRef={videoRef} canvasRef={canvasRef} preRef={preRef} />
      <TopBar />
      <CameraControls ready={ready} onCapture={capture} onFlip={flip} />
      {error && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 p-6 text-center">
          <p className="max-w-sm text-sm text-white/80">{error}</p>
        </div>
      )}
    </main>
  );
}
