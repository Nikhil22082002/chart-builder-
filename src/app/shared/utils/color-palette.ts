const hueStep = 47;

export function generateColorPalette(count: number, saturation = 70, lightness = 55): string[] {
  const safeCount = Math.max(0, count);

  return Array.from({ length: safeCount }, (_, index) => {
    const hue = (index * hueStep) % 360;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  });
}

export function toRgba(hsl: string, alpha: number): string {
  const match = /hsl\((\d+),\s*(\d+)%?,\s*(\d+)%?\)/i.exec(hsl);
  if (!match) {
    return hsl;
  }

  const h = Number(match[1]);
  const s = Number(match[2]) / 100;
  const l = Number(match[3]) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const rr = Math.round((r + m) * 255);
  const gg = Math.round((g + m) * 255);
  const bb = Math.round((b + m) * 255);

  return `rgba(${rr}, ${gg}, ${bb}, ${alpha})`;
}
