import { useState } from "react";
import { RefreshCw } from "lucide-react";

interface Props {
  ready: boolean;
  onCapture: () => void;
  onFlip: () => void;
}

const MODES = ["VIDEO", "PHOTO", "PORTRAIT"] as const;

export function CameraControls({ ready, onCapture, onFlip }: Props) {
  const [mode, setMode] = useState<(typeof MODES)[number]>("PHOTO");

  return (
    <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-4 bg-gradient-to-t from-black/80 to-transparent px-6 pb-8 pt-6">
      {/* Mode selector */}
      <div className="flex items-center gap-6 text-[11px] font-medium tracking-[0.2em] text-white/70">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`transition ${mode === m ? "text-yellow-400" : "hover:text-white"}`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Shutter row */}
      <div className="flex w-full items-center justify-between">
        {/* Last capture placeholder */}
        <div className="h-12 w-12 rounded-md border border-white/30 bg-white/5" />

        {/* Shutter */}
        <button
          type="button"
          onClick={onCapture}
          disabled={!ready}
          aria-label="Capture"
          className="group flex h-[74px] w-[74px] items-center justify-center rounded-full border-[3px] border-white transition disabled:opacity-40"
        >
          <span className="h-[60px] w-[60px] rounded-full bg-white transition group-active:h-[52px] group-active:w-[52px] group-active:bg-neutral-300" />
        </button>

        {/* Flip */}
        <button
          type="button"
          onClick={onFlip}
          disabled={!ready}
          aria-label="Flip camera"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-700/80 text-white transition active:scale-90 disabled:opacity-40"
        >
          <RefreshCw className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
