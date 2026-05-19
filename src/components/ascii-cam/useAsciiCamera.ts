import { useCallback, useEffect, useRef, useState } from "react";

const CHARS = "@#W$9876543210?!abc;:+=-,._ ";
const STEP_X = 4;
const STEP_Y = 8;
const CELL_RATIO = 0.6; // Courier-ish width/height

export type Facing = "user" | "environment";

export function useAsciiCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const facingRef = useRef<Facing>("user");
  const colsRef = useRef(0);
  const rowsRef = useRef(0);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facing, setFacing] = useState<Facing>("user");

  const fitFont = useCallback(() => {
    const pre = preRef.current;
    if (!pre || !colsRef.current || !rowsRef.current) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cellH = Math.min(vh / rowsRef.current, vw / (colsRef.current * CELL_RATIO));
    pre.style.fontSize = `${cellH}px`;
    pre.style.lineHeight = `${cellH}px`;
  }, []);

  const startLoop = useCallback(() => {
    const video = videoRef.current!;
    const canvas = canvasRef.current!;
    const pre = preRef.current!;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;

    colsRef.current = Math.floor(canvas.width / STEP_X);
    rowsRef.current = Math.floor(canvas.height / STEP_Y);
    fitFont();

    const loop = () => {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let text = "";
      for (let y = 0; y < canvas.height; y += STEP_Y) {
        for (let x = 0; x < canvas.width; x += STEP_X) {
          let total = 0;
          let count = 0;
          for (let dy = 0; dy < STEP_Y; dy++) {
            for (let dx = 0; dx < STEP_X; dx++) {
              const px = x + dx;
              const py = y + dy;
              if (px >= canvas.width || py >= canvas.height) continue;
              const i = (py * canvas.width + px) * 4;
              const b = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
              total += b;
              count++;
            }
          }
          const avg = total / count;
          const idx = Math.floor((1 - avg / 255) * (CHARS.length - 1));
          text += CHARS[idx];
        }
        text += "\n";
      }
      pre.textContent = text;
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();
  }, [fitFont]);

  const startCamera = useCallback(
    async (next: Facing) => {
      try {
        setError(null);
        facingRef.current = next;
        setFacing(next);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: next, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = stream;

        const video = videoRef.current!;
        const canvas = canvasRef.current!;
        video.srcObject = stream;

        await new Promise<void>((resolve) => {
          video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            resolve();
          };
        });
        await video.play();
        setReady(true);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        startLoop();
      } catch (err) {
        console.error(err);
        setError("Camera access denied or not available.");
        setReady(false);
      }
    },
    [startLoop],
  );

  const flip = useCallback(async () => {
    const next: Facing = facingRef.current === "user" ? "environment" : "user";
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    await startCamera(next);
  }, [startCamera]);

  const capture = useCallback(() => {
    const pre = preRef.current;
    if (!pre) return;
    const text = pre.textContent ?? "";
    const lines = text.split("\n");
    const rows = lines.length;
    const cols = lines.reduce((m, l) => Math.max(m, l.length), 0);
    if (!rows || !cols) return;

    // Render at fixed cell size for crisp output, matching CELL_RATIO
    const cellH = 14;
    const cellW = cellH * CELL_RATIO;
    const width = Math.ceil(cellW * cols);
    const height = Math.ceil(cellH * rows);

    const out = document.createElement("canvas");
    out.width = width;
    out.height = height;
    const octx = out.getContext("2d")!;
    octx.fillStyle = "#000";
    octx.fillRect(0, 0, width, height);
    octx.fillStyle = "#fff";
    octx.font = `${cellH}px "Courier New", monospace`;
    octx.textBaseline = "top";
    for (let i = 0; i < rows; i++) {
      octx.fillText(lines[i], 0, i * cellH);
    }

    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ascii-cam-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }, []);

  // Auto-start on mount
  useEffect(() => {
    startCamera("user");
    const onResize = () => fitFont();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { videoRef, canvasRef, preRef, ready, error, facing, flip, capture };
}
