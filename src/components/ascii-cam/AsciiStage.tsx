import type { RefObject } from "react";

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  preRef: RefObject<HTMLPreElement | null>;
}

export function AsciiStage({ videoRef, canvasRef, preRef }: Props) {
  return (
    <>
      <video ref={videoRef} className="hidden" autoPlay playsInline muted />
      <canvas ref={canvasRef} className="hidden" />
      <pre
        ref={preRef}
        className="absolute inset-0 m-0 flex items-center justify-center overflow-hidden whitespace-pre p-0 text-center font-mono text-white"
        style={{ letterSpacing: 0, fontFamily: '"Courier New", monospace' }}
      />
    </>
  );
}
