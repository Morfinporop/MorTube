// Generates deterministic SVG thumbnails for demo videos
// Each video gets a unique pattern based on its ID

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function generateGrid(seed: number): string {
  const rng = seededRandom(seed * 7);
  const lines: string[] = [];
  const cols = 8;
  const rows = 5;
  const cw = 640 / cols;
  const ch = 360 / rows;

  for (let i = 0; i <= cols; i++) {
    const opacity = 0.04 + rng() * 0.06;
    lines.push(
      `<line x1="${i * cw}" y1="0" x2="${i * cw}" y2="360" stroke="#ffffff" stroke-opacity="${opacity.toFixed(2)}" stroke-width="0.5"/>`
    );
  }
  for (let j = 0; j <= rows; j++) {
    const opacity = 0.04 + rng() * 0.06;
    lines.push(
      `<line x1="0" y1="${j * ch}" x2="640" y2="${j * ch}" stroke="#ffffff" stroke-opacity="${opacity.toFixed(2)}" stroke-width="0.5"/>`
    );
  }
  return lines.join("\n");
}

function generateCircles(seed: number): string {
  const rng = seededRandom(seed * 13);
  const circles: string[] = [];
  const count = 3 + Math.floor(rng() * 3);

  for (let i = 0; i < count; i++) {
    const cx = 80 + rng() * 480;
    const cy = 60 + rng() * 240;
    const r = 30 + rng() * 80;
    const opacity = 0.04 + rng() * 0.08;
    const gray = Math.floor(100 + rng() * 80);
    circles.push(
      `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="none" stroke="rgb(${gray},${gray},${gray})" stroke-opacity="${opacity.toFixed(2)}" stroke-width="${(0.5 + rng() * 1.5).toFixed(1)}"/>`
    );
  }
  return circles.join("\n");
}

function generateLines(seed: number): string {
  const rng = seededRandom(seed * 31);
  const lines: string[] = [];
  const count = 4 + Math.floor(rng() * 4);

  for (let i = 0; i < count; i++) {
    const x1 = rng() * 640;
    const y1 = rng() * 360;
    const x2 = rng() * 640;
    const y2 = rng() * 360;
    const opacity = 0.05 + rng() * 0.1;
    const gray = Math.floor(120 + rng() * 80);
    lines.push(
      `<line x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="rgb(${gray},${gray},${gray})" stroke-opacity="${opacity.toFixed(2)}" stroke-width="${(0.3 + rng()).toFixed(1)}"/>`
    );
  }

  // Add some accent rectangles
  const rectCount = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < rectCount; i++) {
    const x = rng() * 580;
    const y = rng() * 300;
    const w = 20 + rng() * 60;
    const h = 20 + rng() * 60;
    const opacity = 0.03 + rng() * 0.06;
    const gray = Math.floor(140 + rng() * 60);
    lines.push(
      `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="none" stroke="rgb(${gray},${gray},${gray})" stroke-opacity="${opacity.toFixed(2)}" stroke-width="0.5" rx="2"/>`
    );
  }

  return lines.join("\n");
}

function getCategoryGradient(category: string, seed: number): string {
  // All in grayscale range
  const gradients: Record<string, [string, string]> = {
    "Технологии": ["#0f0f0f", "#1c1c1c"],
    "Дизайн": ["#111111", "#1e1e1e"],
    "DevOps": ["#0a0a0a", "#181818"],
    "Безопасность": ["#0d0d0d", "#1a1a1a"],
    "default": ["#0a0a0a", "#1a1a1a"],
  };
  const [c1, c2] = gradients[category] ?? gradients["default"];
  return `
    <linearGradient id="catGrad${seed}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${c1}"/>
      <stop offset="100%" style="stop-color:${c2}"/>
    </linearGradient>
  `;
}

export function generateThumbnailSvg(
  videoId: string,
  title: string,
  author: string,
  category: string
): string {
  // Create a numeric seed from the video ID
  let seed = 0;
  for (let i = 0; i < videoId.length; i++) {
    seed = (seed * 31 + videoId.charCodeAt(i)) & 0xffffffff;
  }
  seed = Math.abs(seed);

  const rng = seededRandom(seed);

  // Truncate title for display
  const displayTitle =
    title.length > 52 ? title.slice(0, 49) + "..." : title;

  // Break into two lines if long
  const words = displayTitle.split(" ");
  let line1 = "";
  let line2 = "";
  for (const word of words) {
    if (line1.length + word.length < 30) {
      line1 += (line1 ? " " : "") + word;
    } else {
      line2 += (line2 ? " " : "") + word;
    }
  }
  if (line2.length > 38) {
    line2 = line2.slice(0, 35) + "...";
  }

  const catInitial = category.slice(0, 1).toUpperCase();
  const catColor = Math.floor(160 + rng() * 50);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <defs>
    ${getCategoryGradient(category, seed)}
    <linearGradient id="overlay${seed}" x1="0%" y1="60%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#000000;stop-opacity:0"/>
      <stop offset="100%" style="stop-color:#000000;stop-opacity:0.85"/>
    </linearGradient>
    <linearGradient id="topFade${seed}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#000000;stop-opacity:0.3"/>
      <stop offset="100%" style="stop-color:#000000;stop-opacity:0"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="640" height="360" fill="url(#catGrad${seed})"/>

  <!-- Grid lines -->
  ${generateGrid(seed)}

  <!-- Decorative circles -->
  ${generateCircles(seed)}

  <!-- Decorative lines -->
  ${generateLines(seed)}

  <!-- Top fade -->
  <rect width="640" height="120" fill="url(#topFade${seed})"/>

  <!-- Bottom overlay for text readability -->
  <rect width="640" height="360" fill="url(#overlay${seed})"/>

  <!-- Category badge -->
  <rect x="16" y="16" width="${category.length * 8 + 16}" height="24" rx="4" fill="#ffffff" fill-opacity="0.08"/>
  <text x="24" y="33" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="#9ca3af" letter-spacing="0.5">${category.toUpperCase()}</text>

  <!-- Category initial - large decorative -->
  <text x="540" y="240" font-family="system-ui,-apple-system,sans-serif" font-size="160" fill="#ffffff" fill-opacity="0.03" font-weight="700">${catInitial}</text>

  <!-- Author avatar circle -->
  <circle cx="32" cy="316" r="18" fill="#1f1f1f" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
  <text x="32" y="322" font-family="system-ui,-apple-system,sans-serif" font-size="13" fill="rgb(${catColor},${catColor},${catColor})" text-anchor="middle" font-weight="600">${author.slice(0, 1).toUpperCase()}</text>

  <!-- Title lines -->
  ${line2
    ? `
  <text x="58" y="302" font-family="system-ui,-apple-system,sans-serif" font-size="15" fill="#f3f4f6" font-weight="600" letter-spacing="-0.2">${line1}</text>
  <text x="58" y="322" font-family="system-ui,-apple-system,sans-serif" font-size="15" fill="#f3f4f6" font-weight="600" letter-spacing="-0.2">${line2}</text>
  `
    : `
  <text x="58" y="314" font-family="system-ui,-apple-system,sans-serif" font-size="15" fill="#f3f4f6" font-weight="600" letter-spacing="-0.2">${line1}</text>
  `}

  <!-- Author name -->
  <text x="58" y="340" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="#6b7280">${author}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
