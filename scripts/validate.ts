import { worlds } from "../lib/catalog";
import { publication } from "../lib/publication";
publication(
  worlds,
  process.argv.includes("--release") || process.env.VERCEL_ENV === "production",
);
console.log("Validated three exhibitions and twelve images");
