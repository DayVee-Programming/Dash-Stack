// Converts px unit to rem
export const rem = (num: number) => {
  return `${num / 16}rem`;
};

// Creates responsive font size
export const fontClamp = (minPx: number, maxPx: number) => {
  const minViewport = 320;
  const maxViewport = 1470;

  if (typeof minPx !== "number" || typeof maxPx !== "number") {
    throw new TypeError("minPx and maxPx must be numbers (pixels).");
  }
  if (minPx > maxPx) {
    throw new RangeError("minPx should be less than or equal to maxPx.");
  }
  const slopePxPerVw = ((maxPx - minPx) * 100) / (maxViewport - minViewport);
  const interceptPx = minPx - (slopePxPerVw * minViewport) / 100;
  const interceptRem = interceptPx / 16;
  const slopeStr = Number(slopePxPerVw.toFixed(2));
  const interceptStr = Number(interceptRem.toFixed(2));

  return `clamp(${rem(minPx)}, calc(${interceptStr}rem + ${slopeStr}vw), ${rem(maxPx)})`;
};
