export interface GoogleFont {
  n: string;
  w?: number[];
  a?: { wght?: [number, number]; opsz?: [number, number] };
  i?: 1;
  c?: "s" | "a" | "d" | "h" | "m";
}

export const POPULAR_GOOGLE_FONTS = [
  "Playfair Display",
  "Fraunces",
  "Instrument Serif",
  "DM Serif Display",
  "Newsreader",
  "Literata",
  "Lora",
  "EB Garamond",
  "Cormorant Garamond",
  "Libre Baskerville",
  "Young Serif",
  "Bricolage Grotesque",
  "Space Grotesk",
  "Manrope",
  "DM Sans",
  "Syne",
  "Montserrat",
  "Poppins",
] as const;

const CSS2 = "https://fonts.googleapis.com/css2";

const familyParam = (name: string) => encodeURIComponent(name).replace(/%20/g, "+");

function fullSpec(font: GoogleFont): string {
  const ital = font.i === 1;
  const wght = font.a?.wght;
  if (wght) {
    const opsz = font.a?.opsz;
    const tags = [...(ital ? ["ital"] : []), ...(opsz ? ["opsz"] : []), "wght"];
    const values = [
      ...(ital ? ["1"] : []),
      ...(opsz ? [`${opsz[0]}..${opsz[1]}`] : []),
      `${wght[0]}..${wght[1]}`,
    ];
    return `:${tags.join(",")}@${values.join(",")}`;
  }
  const weights = font.w ?? [400];
  if (ital) return `:ital,wght@${weights.map((w) => `1,${w}`).join(";")}`;
  return font.w ? `:wght@${weights.join(";")}` : "";
}

function previewSpec(font: GoogleFont): string {
  const range = font.a?.wght;
  const weights = font.w ?? [400];
  const weight = range
    ? Math.min(Math.max(400, range[0]), range[1])
    : weights.includes(400)
      ? 400
      : weights[0];
  if (font.i === 1) return `:ital,wght@1,${weight}`;
  return weight === 400 ? "" : `:wght@${weight}`;
}

export function googleFontHref(font: GoogleFont): string {
  return `${CSS2}?family=${familyParam(font.n)}${fullSpec(font)}&display=swap`;
}

export function googleFontPreviewHref(fonts: readonly GoogleFont[]): string {
  const families = fonts.map((f) => `family=${familyParam(f.n)}${previewSpec(f)}`).join("&");
  const text = [...new Set(fonts.flatMap((f) => [...f.n]))].toSorted().join("");
  return `${CSS2}?${families}&text=${encodeURIComponent(text)}&display=swap`;
}

export function googleFontWeights(font: GoogleFont): number[] {
  const range = font.a?.wght;
  if (range) {
    const weights: number[] = [];
    for (let w = Math.ceil(range[0] / 100) * 100; w <= range[1]; w += 100) weights.push(w);
    return weights.length ? weights : [range[0]];
  }
  return font.w ?? [400];
}

export function nearestGoogleFontWeight(font: GoogleFont, weight: number): number {
  return googleFontWeights(font).reduce((best, w) =>
    Math.abs(w - weight) < Math.abs(best - weight) ? w : best
  );
}

export function customFontVars(font: GoogleFont, weight: number | null): Record<string, string> {
  const vars: Record<string, string> = { "--font-custom": `"${font.n}"` };
  if (weight !== null) vars["--font-custom-weight"] = String(weight);
  return vars;
}

export const WEIGHT_NAMES: Record<number, string> = {
  100: "Thin",
  200: "Extra Light",
  300: "Light",
  400: "Regular",
  500: "Medium",
  600: "Semibold",
  700: "Bold",
  800: "Extra Bold",
  900: "Black",
};
