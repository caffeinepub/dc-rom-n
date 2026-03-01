// Roman numeral conversion utilities
// Supports 1 to 100,000,000 using vinculum notation (overline = ×1000)
// Vinculum characters use Unicode combining overline: e.g. I̅ V̅ X̅ L̅ C̅ D̅ M̅

export const MAX_VALUE = 100_000_000;

// We represent vinculum (bar-over) using Unicode combining overline U+0305
// So "M̄" is "M\u0305", "V̄" is "V\u0305", etc.
function vinculum(s: string): string {
  return s
    .split("")
    .map((c) => `${c}\u0305`)
    .join("");
}

// Build the numeral map with vinculum support up to 100,000,000
// Standard: 1–3999
// Vinculum single (×1000): 4000–3,999,000
// Double vinculum (×1,000,000): 4,000,000–100,000,000
// We handle this via a layered approach: decompose into millions part + thousands part + units part

// Standard map for 1–3999
const STANDARD_MAP: [number, string][] = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

// Vinculum map for thousands (1000–3,999,000 in steps of 1000, represented as 1–3999 with vinculum)
// e.g., 1000 vinculum = 1,000,000; but we use it for 1000×n
// Actually: a vinculum letter = letter × 1000
// So M̅ = 1,000,000; we build a map of values 1000–3,999,000
const VINCULUM_MAP: [number, string][] = [
  [1_000_000, vinculum("M")],
  [900_000, vinculum("CM")],
  [500_000, vinculum("D")],
  [400_000, vinculum("CD")],
  [100_000, vinculum("C")],
  [90_000, vinculum("XC")],
  [50_000, vinculum("L")],
  [40_000, vinculum("XL")],
  [10_000, vinculum("X")],
  [9_000, vinculum("IX")],
  [5_000, vinculum("V")],
  [4_000, vinculum("IV")],
];

// Double vinculum for millions (1,000,000–100,000,000 in steps of 1,000,000)
// Double vinculum = letter × 1,000,000
function doubleVinculum(s: string): string {
  return s
    .split("")
    .map((c) => `${c}\u0305\u0305`)
    .join("");
}

const DOUBLE_VINCULUM_MAP: [number, string][] = [
  [100_000_000, doubleVinculum("C")],
  [90_000_000, doubleVinculum("XC")],
  [50_000_000, doubleVinculum("L")],
  [40_000_000, doubleVinculum("XL")],
  [10_000_000, doubleVinculum("X")],
  [9_000_000, doubleVinculum("IX")],
  [5_000_000, doubleVinculum("V")],
  [4_000_000, doubleVinculum("IV")],
];

// Combined full map
const FULL_MAP: [number, string][] = [
  ...DOUBLE_VINCULUM_MAP,
  [1_000_000, doubleVinculum("I")], // I̅̅ = 1,000,000
  ...VINCULUM_MAP,
  ...STANDARD_MAP,
];

/**
 * Convert a natural number (1–100,000,000) to Roman numerals.
 * Numbers > 3999 use vinculum notation (combining overline over each letter).
 * Returns null if the number is out of range.
 */
export function toRoman(num: number): string | null {
  if (!Number.isInteger(num) || num < 1 || num > MAX_VALUE) return null;

  let result = "";
  let remaining = num;

  for (const [value, numeral] of FULL_MAP) {
    while (remaining >= value) {
      result += numeral;
      remaining -= value;
    }
  }

  return result;
}

// Build a reverse lookup for fromRoman
// For standard values only (fromRoman only works for standard 1–3999 range
// since vinculum input from keyboard is not practical)
const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

/**
 * Convert a Roman numeral string to a natural number (1–3999 range only).
 * Vinculum notation is not supported for input.
 * Returns null if the input is invalid.
 */
export function fromRoman(input: string): number | null {
  const normalized = input.trim().toUpperCase();

  if (!normalized) return null;

  // Validate: only standard Roman characters allowed
  if (!/^[IVXLCDM]+$/.test(normalized)) return null;

  let result = 0;
  const chars = normalized.split("");

  for (let i = 0; i < chars.length; i++) {
    const current = ROMAN_VALUES[chars[i]];
    const next = i + 1 < chars.length ? ROMAN_VALUES[chars[i + 1]] : 0;

    if (current === undefined) return null;

    if (next > current) {
      result -= current;
    } else {
      result += current;
    }
  }

  // Validate by round-tripping (only works for 1–3999)
  if (result < 1 || result > 3999) return null;
  const reConverted = toRoman(result);
  if (reConverted !== normalized) return null;

  return result;
}

export type ConversionMode = "toRoman" | "fromRoman";
