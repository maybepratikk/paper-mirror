type CropRect = { x: number; y: number; width: number; height: number };
export function normalizeCrop(startX: number, startY: number, endX: number, endY: number, width: number, height: number): CropRect {
  const left = Math.max(0, Math.min(startX, endX)); const top = Math.max(0, Math.min(startY, endY));
  const right = Math.min(width, Math.max(startX, endX)); const bottom = Math.min(height, Math.max(startY, endY));
  return { x: left / width, y: top / height, width: (right - left) / width, height: (bottom - top) / height };
}
export function cropPixels(rect: CropRect, sourceWidth: number, sourceHeight: number) {
  return { sx: Math.round(rect.x * sourceWidth), sy: Math.round(rect.y * sourceHeight), sw: Math.max(1, Math.round(rect.width * sourceWidth)), sh: Math.max(1, Math.round(rect.height * sourceHeight)) };
}
export function isPrivateIPv4(address: string): boolean {
  const octets = address.split('.').map(Number); if (octets.length !== 4 || octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = octets as [number, number, number, number]; return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
