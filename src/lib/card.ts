/**
 * The song printed across Stefan's payment card, as bars from left to right.
 * The homepage's 3D card and the one on /contact both have it. Sizes are in the
 * card's own units, in which it's 22.8 wide.
 */
export const CARD = { width: 22.8, height: 22.8 / 1.586 }

export const cardWave = () => {
  const { width, height } = CARD
  const bars: { x: number; tall: number }[] = []
  for (let x = 0.3; x < width; x += 0.34) {
    const wave =
      Math.abs(
        Math.sin(x * 0.9) * 0.45 +
          Math.sin(x * 1.7 + 1.7) * 0.4 +
          Math.sin(x * 0.37 + 4) * 0.35
      ) *
      (0.35 + 0.65 * Math.sin((x / width) * Math.PI))
    bars.push({ x, tall: 0.3 + wave * height * 0.92 })
  }
  return bars
}
