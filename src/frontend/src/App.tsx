import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Columns2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import {
  type ConversionMode,
  MAX_VALUE,
  fromRoman,
  toRoman,
} from "./utils/romanNumerals";

// ── Small reference table of examples ──
const EXAMPLES_TO_ROMAN: { num: number; roman: string }[] = [
  { num: 1, roman: "I" },
  { num: 9, roman: "IX" },
  { num: 399, roman: "CCCXCIX" },
  { num: 1994, roman: "MCMXCIV" },
  { num: 3999, roman: "MMMCMXCIX" },
  { num: 5000, roman: toRoman(5000) ?? "" },
  { num: 10000, roman: toRoman(10000) ?? "" },
  { num: 100000, roman: toRoman(100000) ?? "" },
  { num: 1000000, roman: toRoman(1000000) ?? "" },
  { num: 100000000, roman: toRoman(100000000) ?? "" },
];

const EXAMPLES_FROM_ROMAN: { num: number; roman: string }[] = [
  { num: 1, roman: "I" },
  { num: 4, roman: "IV" },
  { num: 9, roman: "IX" },
  { num: 14, roman: "XIV" },
  { num: 40, roman: "XL" },
  { num: 90, roman: "XC" },
  { num: 399, roman: "CCCXCIX" },
  { num: 1994, roman: "MCMXCIV" },
  { num: 2024, roman: "MMXXIV" },
  { num: 3999, roman: "MMMCMXCIX" },
];

function formatNumber(n: number): string {
  return n.toLocaleString("es-CO");
}

function NaturalToRoman() {
  const [input, setInput] = useState("");

  const rawInput = input.trim().replace(/[^0-9]/g, "");
  const parsedRaw = rawInput ? Number.parseInt(rawInput, 10) : Number.NaN;
  const isValidInt = !Number.isNaN(parsedRaw) && rawInput !== "";
  const outOfRange = isValidInt && (parsedRaw < 1 || parsedRaw > MAX_VALUE);
  const result = isValidInt && !outOfRange ? toRoman(parsedRaw) : null;

  const handleExample = useCallback((num: number) => {
    setInput(String(num));
  }, []);

  const error = rawInput
    ? Number.isNaN(parsedRaw)
      ? "Por favor ingresa un número entero"
      : outOfRange
        ? `Número fuera de rango (1 – ${formatNumber(MAX_VALUE)})`
        : null
    : null;

  const needsVinculum = isValidInt && !outOfRange && parsedRaw > 3999;

  return (
    <div className="space-y-6">
      {/* Vinculum note */}
      {needsVinculum && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-xs text-primary leading-relaxed"
        >
          <strong>Notación vinculum:</strong> La barra sobre cada letra
          multiplica su valor por 1.000 (p.ej. X&#x0305; = 10.000, M&#x0305; =
          1.000.000). Para centenas de millón se usan dos barras.
        </motion.div>
      )}

      {/* Input */}
      <div className="space-y-2">
        <label
          htmlFor="natural-input"
          className="text-sm font-semibold text-primary uppercase tracking-widest"
        >
          Número Natural
        </label>
        <div className="flex gap-3">
          <Input
            id="natural-input"
            type="number"
            min={1}
            max={MAX_VALUE}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ej: 1994"
            className="text-xl font-mono h-14 text-primary border-border focus-visible:ring-primary placeholder:text-muted-foreground"
          />
          {input && (
            <Button
              variant="ghost"
              size="icon"
              className="h-14 w-14 text-muted-foreground hover:text-primary shrink-0"
              onClick={() => setInput("")}
              aria-label="Limpiar"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Rango válido: 1 – {formatNumber(MAX_VALUE)}
        </p>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-sm text-destructive font-medium"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result ? (
          <motion.div
            key={result}
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border-2 border-accent bg-card p-6 flex items-center justify-between gap-4 flex-wrap"
          >
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground font-body text-sm">
                {formatNumber(parsedRaw)}
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <span
              className="font-display font-bold text-3xl sm:text-4xl text-primary tracking-wider break-all"
              style={{ fontFeatureSettings: '"liga" 0' }}
            >
              {result}
            </span>
          </motion.div>
        ) : rawInput && !error ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border-2 border-dashed border-border bg-card p-6 text-center text-muted-foreground"
          >
            Esperando resultado…
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Examples */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <Columns2 className="h-3.5 w-3.5" /> Ejemplos rápidos
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES_TO_ROMAN.map(({ num }) => (
            <button
              type="button"
              key={num}
              onClick={() => handleExample(num)}
              className="px-3 py-1.5 rounded-lg text-sm font-mono bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {formatNumber(num)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RomanToNatural() {
  const [input, setInput] = useState("");

  const normalized = input.trim().toUpperCase();
  const result = normalized ? fromRoman(normalized) : null;
  const hasError = normalized !== "" && result === null;

  const handleExample = useCallback((roman: string) => {
    setInput(roman);
  }, []);

  return (
    <div className="space-y-6">
      {/* Note about vinculum */}
      <div className="rounded-lg border border-border bg-secondary/50 px-4 py-3 text-xs text-muted-foreground leading-relaxed">
        La conversión de romano a número admite valores estándar (I, V, X, L, C,
        D, M) hasta 3.999. Los números con vinculum (barras) se muestran en la
        conversión Número→Romano.
      </div>

      {/* Input */}
      <div className="space-y-2">
        <label
          htmlFor="roman-input"
          className="text-sm font-semibold text-primary uppercase tracking-widest"
        >
          Número Romano
        </label>
        <div className="flex gap-3">
          <Input
            id="roman-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Ej: MCMXCIV"
            maxLength={20}
            className="text-xl font-mono h-14 text-primary border-border focus-visible:ring-primary placeholder:text-muted-foreground uppercase"
          />
          {input && (
            <Button
              variant="ghost"
              size="icon"
              className="h-14 w-14 text-muted-foreground hover:text-primary shrink-0"
              onClick={() => setInput("")}
              aria-label="Limpiar"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
        <AnimatePresence>
          {hasError && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-sm text-destructive font-medium"
            >
              Romano inválido — verifica que uses solo I, V, X, L, C, D, M en
              orden correcto
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result !== null ? (
          <motion.div
            key={result}
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border-2 border-accent bg-card p-6 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-muted-foreground text-sm">
                {normalized}
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <span className="font-display font-bold text-5xl sm:text-6xl text-primary">
              {formatNumber(result)}
            </span>
          </motion.div>
        ) : input && !hasError ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border-2 border-dashed border-border bg-card p-6 text-center text-muted-foreground"
          >
            Esperando resultado…
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Examples */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <Columns2 className="h-3.5 w-3.5" /> Ejemplos rápidos
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES_FROM_ROMAN.map(({ num, roman }) => (
            <button
              type="button"
              key={roman}
              onClick={() => handleExample(roman)}
              className="px-3 py-1.5 rounded-lg text-sm font-mono bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {roman} → {num}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<ConversionMode>("toRoman");
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Subtle decorative dot pattern */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, oklch(0.35 0.18 250 / 0.05) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
        aria-hidden
      />

      {/* Header */}
      <header className="relative z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-4 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ rotate: -10, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center"
            >
              <span className="font-display font-black text-accent-foreground text-sm">
                DC
              </span>
            </motion.div>
            <div>
              <h1 className="font-display font-extrabold text-2xl tracking-tight text-accent leading-none">
                DC Román
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5 font-body">
                Conversor de Números Romanos
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-xs font-mono text-muted-foreground px-2 py-1 rounded bg-secondary">
              1 – {formatNumber(MAX_VALUE)}
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 max-w-2xl w-full mx-auto px-4 py-8 sm:py-12">
        {/* Page intro */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 text-center"
        >
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-primary leading-tight">
            Convierte al instante
          </h2>
          <p className="mt-2 text-muted-foreground font-body max-w-md mx-auto text-sm sm:text-base">
            Del 1 al {formatNumber(MAX_VALUE)} — ingresa un número natural o
            romano y obtén su equivalente en tiempo real.
          </p>
        </motion.div>

        {/* Converter card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden"
        >
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as ConversionMode)}
            className="w-full"
          >
            <TabsList className="w-full rounded-none border-b border-border bg-secondary h-14 p-1.5 gap-1">
              <TabsTrigger
                value="toRoman"
                className="flex-1 rounded-lg font-body font-semibold text-sm data-[state=active]:bg-accent data-[state=active]:text-accent-foreground data-[state=active]:shadow-none transition-all"
              >
                Número → Romano
              </TabsTrigger>
              <TabsTrigger
                value="fromRoman"
                className="flex-1 rounded-lg font-body font-semibold text-sm data-[state=active]:bg-accent data-[state=active]:text-accent-foreground data-[state=active]:shadow-none transition-all"
              >
                Romano → Número
              </TabsTrigger>
            </TabsList>

            <div className="p-6 sm:p-8">
              <TabsContent
                value="toRoman"
                className="mt-0 focus-visible:outline-none"
              >
                <NaturalToRoman />
              </TabsContent>
              <TabsContent
                value="fromRoman"
                className="mt-0 focus-visible:outline-none"
              >
                <RomanToNatural />
              </TabsContent>
            </div>
          </Tabs>
        </motion.div>

        {/* Reference table */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="mt-8 bg-card rounded-2xl border border-border shadow-xs p-6"
        >
          <h3 className="font-display font-bold text-lg text-primary mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-accent rounded-full inline-block" />
            Tabla de Referencia
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Estándar (1–3999)
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
                {[
                  { num: 1, roman: "I" },
                  { num: 4, roman: "IV" },
                  { num: 5, roman: "V" },
                  { num: 9, roman: "IX" },
                  { num: 10, roman: "X" },
                  { num: 40, roman: "XL" },
                  { num: 50, roman: "L" },
                  { num: 90, roman: "XC" },
                  { num: 100, roman: "C" },
                  { num: 400, roman: "CD" },
                  { num: 500, roman: "D" },
                  { num: 900, roman: "CM" },
                  { num: 1000, roman: "M" },
                ].map(({ num, roman }) => (
                  <div
                    key={roman}
                    className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-secondary border border-border"
                  >
                    <span className="font-display font-bold text-base text-primary">
                      {roman}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono">
                      {num}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Vinculum — una barra (×1.000)
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {[
                  { num: 4000, label: "IV\u0305" },
                  { num: 5000, label: "V\u0305" },
                  { num: 10000, label: "X\u0305" },
                  { num: 50000, label: "L\u0305" },
                  { num: 100000, label: "C\u0305" },
                  { num: 500000, label: "D\u0305" },
                  { num: 1000000, label: "M\u0305" },
                ].map(({ num, label }) => (
                  <div
                    key={num}
                    className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-secondary border border-border"
                  >
                    <span className="font-display font-bold text-base text-primary">
                      {label}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono">
                      {formatNumber(num)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Doble vinculum (×1.000.000)
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {[
                  { num: 4000000, label: "IV\u0305\u0305" },
                  { num: 5000000, label: "V\u0305\u0305" },
                  { num: 10000000, label: "X\u0305\u0305" },
                  { num: 50000000, label: "L\u0305\u0305" },
                  { num: 100000000, label: "C\u0305\u0305" },
                ].map(({ num, label }) => (
                  <div
                    key={num}
                    className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-secondary border border-border"
                  >
                    <span className="font-display font-bold text-base text-primary">
                      {label}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono">
                      {formatNumber(num)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border bg-card/60 py-4 px-4 text-center">
        <p className="text-xs text-muted-foreground font-body">
          © {currentYear}. Hecho con <span className="text-accent">♥</span>{" "}
          usando{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
