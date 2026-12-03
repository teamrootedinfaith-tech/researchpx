import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const source = fs.readFileSync(path.join(root, "src/data/catalog.ts"), "utf8");
const images = [
  ...[...source.matchAll(/image:\s*"([^"]+)"/g)].map((match) => match[1].split("?")[0]),
  ...[...source.matchAll(/image:\s*productImage\("([^"]+)"\)/g)].map((match) => `/images/${match[1]}`),
];
const skus = [...source.matchAll(/sku:\s*"([^"]+)"/g)].map((match) => match[1]);
const names = [...source.matchAll(/name:\s*"([^"]+)"/g)].map((match) => match[1]);

const errors = [];
if (new Set(skus).size !== skus.length) errors.push("Duplicate SKU");
if (images.length !== skus.length) errors.push(`Image count ${images.length} != SKU count ${skus.length}`);

for (const image of images) {
  const file = path.join(root, "public", image);
  if (!fs.existsSync(file)) errors.push(`Missing file ${image}`);
  else if (fs.statSync(file).size < 1000) errors.push(`Suspiciously small file ${image}`);
}

const onDisk = fs.readdirSync(path.join(root, "public/images")).filter((file) => file.endsWith(".webp"));
const referenced = new Set(images.map((image) => path.basename(image)));
const pageSource = fs.readFileSync(path.join(root, "src/app/page.tsx"), "utf8");
for (const file of onDisk) {
  if (!referenced.has(file) && !pageSource.includes(file)) errors.push(`Unreferenced image ${file}`);
}

if (fs.existsSync(path.join(root, "public/studio.webp"))) errors.push("studio.webp is unused illustrated art and should not ship");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Catalog OK: ${names.length} name fields, ${skus.length} SKUs, ${onDisk.length} label images.`);
