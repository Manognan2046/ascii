import { Bolt, Settings2, ChevronUp } from "lucide-react";

export function TopBar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-4 text-white">
      <button
        type="button"
        className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition active:scale-90"
        aria-label="Flash"
      >
        <Bolt className="h-4 w-4" />
      </button>
      <button
        type="button"
        className="pointer-events-auto flex items-center gap-1 rounded-full bg-black/40 px-3 py-1.5 text-xs font-medium backdrop-blur-md transition active:scale-95"
      >
        <ChevronUp className="h-3 w-3" />
        Options
      </button>
      <button
        type="button"
        className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition active:scale-90"
        aria-label="Settings"
      >
        <Settings2 className="h-4 w-4" />
      </button>
    </div>
  );
}
