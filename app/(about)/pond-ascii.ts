export const POND_CELL_WIDTH = 7;
export const POND_CELL_HEIGHT = 10;
export const POND_FONT = "10px Menlo, Consolas, monospace";

const CHARACTERS = ".:;=+x%S8@";

export function liftPondColor(r: number, g: number, b: number) {
  const lift = .5 * (1 - (r * .3 + g * .59 + b * .11) / 255);
  return [r + (232 - r) * lift, g + (236 - g) * lift, b + (230 - b) * lift];
}

export function drawPondCell(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, g: number, b: number, alpha: number, density: number) {
  ctx.fillStyle = `rgba(${r},${g},${b},${alpha * .24})`;
  ctx.fillRect(x, y, POND_CELL_WIDTH - 1, POND_CELL_HEIGHT - 1);
  ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
  ctx.fillText(CHARACTERS[Math.min(CHARACTERS.length - 1, Math.floor(density * CHARACTERS.length))], x, y);
}
