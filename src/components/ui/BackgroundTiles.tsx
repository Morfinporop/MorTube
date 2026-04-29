import { useEffect, useRef, useCallback } from "react";

const TILE_SIZE = 48;
const TILE_GAP = 4;
const STEP = TILE_SIZE + TILE_GAP;

interface Tile {
  col: number;
  row: number;
  group: 0 | 1; // 0 = moves top-right, 1 = moves bottom-left
  baseOpacity: number;
}

export default function BackgroundTiles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const scrollYRef = useRef(0);
  const tilesRef = useRef<Tile[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });

  const buildTiles = useCallback((w: number, h: number) => {
    const cols = Math.ceil(w / STEP) + 2;
    const rows = Math.ceil(h / STEP) + 2;
    const tiles: Tile[] = [];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const group = ((col + row) % 2) as 0 | 1;
        tiles.push({
          col,
          row,
          group,
          baseOpacity: 0.025 + Math.random() * 0.035,
        });
      }
    }
    tilesRef.current = tiles;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w, h } = sizeRef.current;
    ctx.clearRect(0, 0, w, h);

    const scrollY = scrollYRef.current;
    // Parallax factor — subtle and smooth
    const speed0 = scrollY * 0.18; // group 0: moves down-right
    const speed1 = scrollY * 0.18; // group 1: moves up-left

    for (const tile of tilesRef.current) {
      let dx = 0;
      let dy = 0;

      if (tile.group === 0) {
        // Half moves from top toward bottom-left
        dx = -speed0 * 0.6;
        dy = speed0;
      } else {
        // Half moves from bottom toward top-right
        dx = speed1 * 0.6;
        dy = -speed1;
      }

      const x = tile.col * STEP + dx;
      const y = tile.row * STEP + dy;

      // Cull offscreen tiles
      if (x > w + STEP || x < -STEP * 2 || y > h + STEP || y < -STEP * 2) {
        continue;
      }

      ctx.globalAlpha = tile.baseOpacity;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(x, y, TILE_SIZE, TILE_SIZE, 4);
      ctx.fill();

      // Subtle border
      ctx.globalAlpha = tile.baseOpacity * 0.6;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
  }, []);

  const tick = useCallback(() => {
    draw();
    animFrameRef.current = requestAnimationFrame(tick);
  }, [draw]);

  const handleScroll = useCallback(() => {
    scrollYRef.current = window.scrollY;
  }, []);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    sizeRef.current = { w, h };
    buildTiles(w, h);
  }, [buildTiles]);

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [handleResize, handleScroll, tick]);

  return (
    <>
      {/* Fixed canvas background */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 0 }}
        aria-hidden="true"
      />
      {/* Soft darkening overlay for readability */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.60) 50%, rgba(0,0,0,0.72) 100%)",
        }}
        aria-hidden="true"
      />
    </>
  );
}
