import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

/**
 * Fluitec Viscosity Calculator — Lovable-ready
 * -------------------------------------------------------------
 * - Drop into a React + Tailwind + shadcn/ui project.
 * - Relies on brand tokens/classes from the Fluitec UI kit you pasted earlier.
 * - All formulas are implemented exactly as in the provided spreadsheet.
 */

// ----------------------------- Types & Data -------------------------------

type Product = "Decon HD" | "Decon (APAC)" | "Decon A" | "Decon";

type Iso = 32 | 46 | 68 | 220 | 320;

interface Range { min: number; max: number }

interface Model {
  label: string;
  fn: (t: number, v0: number) => number;
  range: Range;
}

const PRODUCT_OPTIONS: Product[] = [
  "Decon HD",
  "Decon (APAC)",
  "Decon A",
  "Decon",
];

const ISO_OPTIONS_BY_PRODUCT: Record<Product, Iso[]> = {
  "Decon HD": [220, 320],
  "Decon (APAC)": [32, 46, 68],
  "Decon A": [32, 46, 68],
  "Decon": [32, 46, 68],
};

const ISO_RANGES: Record<string, Range> = {
  // Decon HD ranges
  "Decon HD|220": { min: 198, max: 242 },
  "Decon HD|320": { min: 288, max: 352 },
  // Shared ranges for 32/46/68 across Decon (APAC), Decon A, Decon
  "*|32": { min: 28.8, max: 35.2 },
  "*|46": { min: 41.4, max: 50.6 },
  "*|68": { min: 61.2, max: 74.8 },
};

function getRange(product: Product, iso: Iso): Range {
  if (product === "Decon HD" && (iso === 220 || iso === 320)) {
    return ISO_RANGES[`${product}|${iso}`];
  }
  // 32/46/68 ranges shared
  if (iso === 32 || iso === 46 || iso === 68) return ISO_RANGES[`*|${iso}`];
  // Fallback (shouldn't occur)
  return { min: 0, max: Number.POSITIVE_INFINITY };
}

function getModel(product: Product, iso: Iso): Model | null {
  const range = getRange(product, iso);

  // t = treat rate (%), v0 = initial viscosity
  switch (product) {
    case "Decon HD":
      if (iso === 220) {
        return {
          label: "Decon HD · ISO 220",
          fn: (t, v0) => 0.0512 * (t ** 2) - 0.9478 * t + v0, // B14
          range,
        };
      }
      if (iso === 320) {
        return {
          label: "Decon HD · ISO 320",
          fn: (t, v0) => 0.0597 * (t ** 3) - 0.9097 * (t ** 2) + 1.5115 * t + v0, // E14
          range,
        };
      }
      return null;

    case "Decon (APAC)":
      if (iso === 32) {
        return {
          label: "Decon (APAC) · ISO 32",
          fn: (t, v0) => 0.0002 * (t ** 3) + 0.0006 * (t ** 2) - 0.2641 * t + v0, // B23
          range,
        };
      }
      if (iso === 46) {
        return {
          label: "Decon (APAC) · ISO 46",
          fn: (t, v0) => -0.0018 * (t ** 3) + 0.0628 * (t ** 2) - 0.9119 * t + v0, // E23
          range,
        };
      }
      if (iso === 68) {
        return {
          label: "Decon (APAC) · ISO 68",
          fn: (t, v0) => 0.0011 * (t ** 3) + 0.0103 * (t ** 2) - 1.1412 * t + v0, // H23
          range,
        };
      }
      return null;

    case "Decon A":
      if (iso === 32) {
        return {
          label: "Decon A · ISO 32",
          fn: (t, v0) => 0.0029 * (t ** 2) - 0.3212 * t + v0, // B32
          range,
        };
      }
      if (iso === 46) {
        return {
          label: "Decon A · ISO 46",
          fn: (t, v0) => -0.0894 * (t ** 3) + 1.2375 * (t ** 2) - 3.6959 * t + v0, // E32
          range,
        };
      }
      if (iso === 68) {
        return {
          label: "Decon A · ISO 68",
          fn: (t, v0) => -0.0015 * (t ** 3) + 0.0893 * (t ** 2) - 2.1146 * t + v0, // H32
          range,
        };
      }
      return null;

    case "Decon":
      if (iso === 32) {
        return {
          label: "Decon · ISO 32",
          fn: (t, v0) => 0.0029 * (t ** 2) - 0.1258 * t + v0, // B42
          range,
        };
      }
      if (iso === 46) {
        return {
          label: "Decon · ISO 46",
          fn: (t, v0) => -0.0044 * (t ** 2) - 0.3809 * t + v0, // E42
          range,
        };
      }
      if (iso === 68) {
        return {
          label: "Decon · ISO 68",
          fn: (t, v0) => 0.0001 * (t ** 3) - 0.0112 * (t ** 2) - 0.1359 * t + v0, // H42
          range,
        };
      }
      return null;
  }
}

// ----------------------------- Component ----------------------------------

export default function ViscosityCalculator() {
  const [product, setProduct] = React.useState<Product>("Decon HD");
  const [iso, setIso] = React.useState<Iso>(220);
  const [initialVis, setInitialVis] = React.useState<string>("");
  const [treatRate, setTreatRate] = React.useState<string>("");

  // Keep ISO options aligned with product
  React.useEffect(() => {
    const options = ISO_OPTIONS_BY_PRODUCT[product];
    if (!options.includes(iso)) {
      setIso(options[0]);
    }
  }, [product]);

  const t = Number(treatRate);
  const v0 = Number(initialVis);

  const errors: string[] = [];
  if (treatRate !== "" && !(t >= 0 && t <= 100)) errors.push("Treat rate must be 0–100%.");
  if (initialVis !== "" && !(v0 > 0)) errors.push("Initial viscosity must be > 0 cSt.");

  const model = getModel(product, iso);

  let actual: number | null = null;
  if (!errors.length && model && Number.isFinite(t) && Number.isFinite(v0)) {
    actual = model.fn(t, v0);
  }

  const resultLabel = model?.label ?? "";
  const withinRange = actual != null && model ? actual >= model.range.min && actual <= model.range.max : null;

  // Formatting helper
  const fmt = (n: number) => n.toFixed(1);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 grid gap-8 lg:grid-cols-2">
      {/* Inputs */}
      <Card className="card rounded-xl">
        <CardContent className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold">In‑Service Viscosity Calculator</h1>
            <p className="text-muted">Calculate the resulting viscosity at 40 °C (cSt) based on product, ISO grade, and treat rate.</p>
          </div>

          <div className="grid gap-5">
            {/* Product */}
            <div className="grid gap-2">
              <Label>Product</Label>
              <Select value={product} onValueChange={(v) => setProduct(v as Product)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_OPTIONS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* ISO VG */}
            <div className="grid gap-2">
              <Label>ISO VG</Label>
              <Select value={String(iso)} onValueChange={(v) => setIso(Number(v) as Iso)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select ISO VG" />
                </SelectTrigger>
                <SelectContent>
                  {ISO_OPTIONS_BY_PRODUCT[product].map((g) => (
                    <SelectItem key={g} value={String(g)}>{g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Initial viscosity */}
            <div className="grid gap-2">
              <Label>Initial (In‑Service) Viscosity at 40 °C (cSt)</Label>
              <Input
                inputMode="decimal"
                placeholder="e.g., 229"
                className="rounded-xl"
                value={initialVis}
                onChange={(e) => setInitialVis(e.target.value)}
              />
            </div>

            {/* Treat rate */}
            <div className="grid gap-2">
              <Label>Treat Rate (%)</Label>
              <Input
                inputMode="decimal"
                placeholder="e.g., 8"
                className="rounded-xl"
                value={treatRate}
                onChange={(e) => setTreatRate(e.target.value)}
              />
            </div>

            {/* Validation messages */}
            {errors.length > 0 && (
              <div className="text-sm text-red-600">
                {errors.map((err, i) => (
                  <div key={i}>{err}</div>
                ))}
              </div>
            )}
          </div>

          {/* Quick presets for testing parity with spreadsheet */}
          <div className="pt-4 border-t">
            <div className="text-sm font-medium">Quick presets</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setProduct("Decon HD");
                  setIso(220);
                  setInitialVis("229");
                  setTreatRate("8");
                }}
              >
                Decon HD · 220 · v0=229 · t=8
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setProduct("Decon (APAC)");
                  setIso(46);
                  setInitialVis("46");
                  setTreatRate("5");
                }}
              >
                APAC · 46 · v0=46 · t=5
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setProduct("Decon A");
                  setIso(68);
                  setInitialVis("65");
                  setTreatRate("3");
                }}
              >
                Decon A · 68 · v0=65 · t=3
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setProduct("Decon");
                  setIso(46);
                  setInitialVis("46");
                  setTreatRate("5");
                }}
              >
                Decon · 46 · v0=46 · t=5
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Output */}
      <Card className="card rounded-xl">
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted">Result</div>
              <h2 className="text-2xl font-bold">Resulting Viscosity at 40 °C</h2>
            </div>
            {withinRange !== null && (
              withinRange ? (
                <Badge className="bg-brand text-white rounded-xl">Within grade range</Badge>
              ) : (
                <Badge variant="secondary" className="rounded-xl">Outside nominal range</Badge>
              )
            )}
          </div>

          <div className="rounded-2xl bg-surface p-8 shadow-soft">
            {actual != null ? (
              <div className="text-5xl font-extrabold tracking-tight">
                {fmt(actual)} <span className="text-xl font-semibold">cSt</span>
              </div>
            ) : (
              <div className="text-muted">Enter values to calculate.</div>
            )}
          </div>

          <div className="text-sm text-muted">
            {resultLabel && (
              <div>
                Formula: <span className="font-medium text-foreground">{resultLabel}</span>
              </div>
            )}
            {model && (
              <div>Nominal range: {model.range.min}–{model.range.max} cSt</div>
            )}
          </div>

          <div className="text-xs text-muted">
            Notes: Treat Rate (%) accepts decimals (e.g., 2.5). Display is rounded to one decimal place; internal math uses full precision.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
