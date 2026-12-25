/** A telephone-handset coil along the x axis, centred on `y`. */
export function coilPath(length: number, y: number, pitch = 17, rx = 7.5, ry = 10): string {
  let d = "";
  for (let u = 0; u <= length; u += 2) {
    const a = (u / pitch) * Math.PI * 2;
    d += `${d ? "L" : "M"}${(u + Math.cos(a) * rx).toFixed(1)} ${(y + Math.sin(a) * ry).toFixed(1)}`;
  }
  return d;
}
