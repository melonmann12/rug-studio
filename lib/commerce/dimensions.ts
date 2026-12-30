/** Only convert dimensions that explicitly include a unit. Shopify's option value remains the source label. */
export function dimensionDisplay(value: string): { original: string; metric: string; imperial: string; secondary: string } | null {
  const original = value.trim();
  const match = original.match(/^(\d+(?:\.\d+)?)\s*(cm|in(?:ches)?|"|ft|feet|')?\s*[x×]\s*(\d+(?:\.\d+)?)\s*(cm|in(?:ches)?|"|ft|feet|')$/i);
  if (!match) return null;
  const [, width, firstUnit, height, lastUnit] = match;
  const unit = lastUnit.toLowerCase();
  if (firstUnit && firstUnit.toLowerCase() !== unit) return null;
  const widthNumber = Number(width);
  const heightNumber = Number(height);
  if (widthNumber <= 0 || heightNumber <= 0) return null;

  const centimeterFactor = unit === "cm" ? 1 : unit === "ft" || unit === "feet" || unit === "'" ? 30.48 : 2.54;
  const widthCm = widthNumber * centimeterFactor;
  const heightCm = heightNumber * centimeterFactor;
  const rounded = (number: number) => Number(number.toFixed(1)).toString();
  const metric = `${rounded(widthCm)} × ${rounded(heightCm)} cm`;
  const imperial = `${rounded(widthCm / 2.54)} × ${rounded(heightCm / 2.54)} in`;
  return { original, metric, imperial, secondary: unit === "cm" ? imperial : metric };
}
