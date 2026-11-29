import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { FALLBACK_PRODUCTS } from "../src/data/fallbackData.js";
import { STANDARDIZED_SPECS } from "../src/utils/productStandardizer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUT_DIR = path.resolve(__dirname, "../pinterest-pins");
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapText(text, maxCharsPerLine = 38, maxLines = 2) {
  const words = String(text || "").trim().split(/\s+/);
  const lines = [];
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if ((current + " " + w).trim().length <= maxCharsPerLine) {
      current = (current + " " + w).trim();
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) {
        // Add ellipsis to last line
        lines[maxLines - 1] = lines[maxLines - 1].slice(0, maxCharsPerLine - 3).trim() + "...";
        current = "";
        break;
      }
      current = w;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export async function generatePinForProduct(prod, outPathOverride = null) {
  const slug = prod.slug || prod._id;
  const imgPath = path.resolve(__dirname, `../public/images/${slug}.webp`);
  if (!fs.existsSync(imgPath)) {
    throw new Error(`Missing product image: ${imgPath}`);
  }

  const specs = STANDARDIZED_SPECS[slug] || {};
  const weight = prod.weight || specs.weight || "";
  const size = prod.size || specs.size || "";
  const specLine = [
    weight ? `Wt: ${weight}` : "",
    size ? `Size: ${size}` : "",
  ]
    .filter(Boolean)
    .join("  •  ") || "Handcrafted in Jaipur • Earth-Mined Crystal";

  const cleanName = String(prod.name || "").split("|")[0].trim();
  const titleLines = wrapText(cleanName, 38, 2);
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="500" y="${1172 + idx * 46}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="bold" fill="#0F172A">${escapeXml(line)}</text>`
    )
    .join("\n");

  const specY = titleLines.length === 1 ? 1230 : 1272;
  const ctaY = titleLines.length === 1 ? 1285 : 1322;

  // Base 1000x1500 SVG frame + luxury typography
  const svgOverlay = Buffer.from(`
    <svg width="1000" height="1500" xmlns="http://www.w3.org/2000/svg">
      <!-- Warm Ivory Luxury Background -->
      <rect width="1000" height="1500" fill="#FAF7F2" />

      <!-- Outer & Inner Gold Border -->
      <rect x="24" y="24" width="952" height="1452" rx="24" fill="none" stroke="#D4AF37" stroke-width="2.5" stroke-opacity="0.7" />
      <rect x="34" y="34" width="932" height="1432" rx="18" fill="none" stroke="#D4AF37" stroke-width="1" stroke-opacity="0.35" />

      <!-- Top Brand Header -->
      <text x="500" y="92" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="bold" letter-spacing="6" fill="#1E293B">CRYSTAL JAIPURIA</text>
      <text x="500" y="124" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="bold" letter-spacing="4" fill="#B45309">JAIPUR HERITAGE  •  EST. 1989</text>

      <!-- White Product Showcase Card -->
      <rect x="65" y="155" width="870" height="940" rx="28" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2" />

      <!-- Top-Right Authenticity Badge -->
      <rect x="625" y="180" width="285" height="38" rx="19" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1" />
      <text x="767" y="204" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="bold" letter-spacing="1.2" fill="#92400E">100% NATURAL GEMSTONE</text>

      <!-- Bottom Product Typography -->
      ${titleSvg}

      <text x="500" y="${specY}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="600" fill="#64748B">${escapeXml(specLine.slice(0, 62))}</text>

      <!-- Luxury CTA Pill (Safe from Pinterest bottom UI) -->
      <rect x="235" y="${ctaY}" width="530" height="62" rx="31" fill="#0F172A" />
      <text x="500" y="${ctaY + 39}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold" letter-spacing="1.5" fill="#FAF7F2">SHOP HANDCRAFTED IDOLS  →</text>

      <text x="500" y="${ctaY + 95}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="600" letter-spacing="1" fill="#94A3B8">www.crystaljaipuria.com</text>
    </svg>
  `);

  // Resize product image cleanly to fit inside the 870x940 card (with comfortable padding)
  const productBuffer = await sharp(imgPath)
    .resize(800, 820, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    })
    .toBuffer();

  const outFile = outPathOverride || path.join(OUT_DIR, `${slug}.jpg`);

  await sharp(svgOverlay)
    .composite([
      {
        input: productBuffer,
        top: 235,
        left: 100,
      },
    ])
    .jpeg({ quality: 92 })
    .toFile(outFile);

  return outFile;
}

// CLI execution
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const targets =
    args.length > 0
      ? FALLBACK_PRODUCTS.filter((p) => args.includes(p.slug || p._id))
      : FALLBACK_PRODUCTS;

  (async () => {
    console.log(`🎨 Generating 1000x1500 Pinterest Pins for ${targets.length} products...`);
    let count = 0;
    for (const prod of targets) {
      try {
        const out = await generatePinForProduct(prod);
        count++;
        if (targets.length <= 10 || count % 20 === 0) {
          console.log(`   ✅ [${count}/${targets.length}] ${path.basename(out)}`);
        }
      } catch (err) {
        console.warn(`   ⚠️ Skipped ${prod.slug}: ${err.message}`);
      }
    }
    console.log(`🎉 Generated ${count} branded 1000x1500 Pinterest Pin images in /pinterest-pins!`);
  })();
}
