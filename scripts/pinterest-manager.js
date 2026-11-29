import fs from "fs";
import path from "path";
import https from "https";
import { fileURLToPath } from "url";
import { FALLBACK_PRODUCTS } from "../src/data/fallbackData.js";
import { FALLBACK_BLOGS } from "../src/data/fallbackBlogs.js";
import { generatePinForProduct } from "./generate-pin-images.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CREDS_PATH = path.resolve(__dirname, "../pinterest-credentials.json");
const TOKENS_PATH = path.resolve(__dirname, "../pinterest-tokens.json");
const POSTED_PATH = path.resolve(__dirname, "../pinterest-posted.json");
const BASE_URL = "https://www.crystaljaipuria.com";

const CATEGORY_BOARDS = [
  {
    key: "god-statues",
    name: "Gemstone God Statues & Sacred Idols",
    description: "Hand-carved natural gemstone Hindu deity murtis — Ganesha, Shiva, Krishna, Lakshmi & Buddha crafted in Jaipur by Crystal Jaipuria.",
  },
  {
    key: "shivling",
    name: "Natural Sphatik & Gemstone Shivlings",
    description: "100% earth-mined Sphatik (Clear Quartz), Green Jade, Red Jasper, Lapis Lazuli & Ruby Shivlings for home mandir and temple pooja.",
  },
  {
    key: "shree-yantra",
    name: "Crystal Shree Yantra & Vastu",
    description: "Certified 3D Meru Sphatik Shree Yantras and sacred Vastu geometry carvings for prosperity and positive energy.",
  },
  {
    key: "crystal-statues",
    name: "Handcrafted Crystal Idols & Home Decor",
    description: "Luxury natural gemstone sculptures, Vastu 7 running horses, rose quartz swans, elephants, angels & diyas from Jaipur.",
  },
  {
    key: "blogs",
    name: "Jaipur Gemstone Guides & Care",
    description: "Expert guides on verifying natural Sphatik vs glass, choosing gemstone sculptures, Vastu placement & stone care.",
  },
];

function loadJson(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function saveJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

const IS_SANDBOX = process.argv.includes("--sandbox");
const PINTEREST_API_BASE = IS_SANDBOX
  ? "https://api-sandbox.pinterest.com"
  : "https://api.pinterest.com";

function apiRequest(method, apiPath, accessToken, payload = null) {
  return new Promise((resolve, reject) => {
    const body = payload ? JSON.stringify(payload) : null;
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    };
    if (body) {
      headers["Content-Type"] = "application/json";
      headers["Content-Length"] = Buffer.byteLength(body);
    }

    const req = https.request(
      `${PINTEREST_API_BASE}${apiPath}`,
      { method, headers },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          try {
            const parsed = data ? JSON.parse(data) : {};
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsed);
            } else {
              reject(new Error(`HTTP ${res.statusCode} ${apiPath}: ${data}`));
            }
          } catch {
            reject(new Error(`HTTP ${res.statusCode} ${apiPath}: ${data}`));
          }
        });
      }
    );
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

function refreshAccessToken(creds, tokens) {
  return new Promise((resolve, reject) => {
    if (!tokens.refresh_token) {
      return reject(new Error("No refresh_token available. Run pinterest-auth.js again."));
    }
    const basicAuth = Buffer.from(`${creds.appId}:${creds.appSecret}`).toString("base64");
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: tokens.refresh_token,
    }).toString();

    const req = https.request(
      "https://api.pinterest.com/v5/oauth/token",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300 && parsed.access_token) {
              const updated = {
                ...tokens,
                ...parsed,
                obtainedAt: Date.now(),
              };
              saveJson(TOKENS_PATH, updated);
              resolve(updated);
            } else {
              reject(new Error(`Token refresh failed (${res.statusCode}): ${data}`));
            }
          } catch {
            reject(new Error(`Token refresh parse error: ${data}`));
          }
        });
      }
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function getValidToken() {
  const creds = loadJson(CREDS_PATH);
  let tokens = loadJson(TOKENS_PATH);
  if (!creds || !tokens?.access_token) {
    throw new Error("Pinterest not authorized yet. Run: node scripts/pinterest-auth.js");
  }
  const ageSec = (Date.now() - (tokens.obtainedAt || 0)) / 1000;
  if (tokens.expires_in && ageSec > tokens.expires_in - 3600) {
    console.log("🔄 Refreshing Pinterest access token...");
    tokens = await refreshAccessToken(creds, tokens);
  }
  return tokens.access_token;
}

async function ensureBoards(token) {
  const existingRes = await apiRequest("GET", "/v5/boards?page_size=100", token);
  const existing = existingRes.items || [];
  const boardMap = {};

  for (const b of CATEGORY_BOARDS) {
    const found = existing.find((eb) => eb.name.toLowerCase() === b.name.toLowerCase());
    if (found) {
      boardMap[b.key] = found.id;
    } else {
      console.log(`📌 Creating board: ${b.name}...`);
      const created = await apiRequest("POST", "/v5/boards", token, {
        name: b.name,
        description: b.description,
        privacy: "PUBLIC",
      });
      boardMap[b.key] = created.id;
    }
  }
  return boardMap;
}

function getBoardKeyForProduct(prod) {
  const text = `${prod.slug || ""} ${prod.name || ""} ${prod.categoryId?.slug || ""} ${prod.categoryId?.name || ""}`.toLowerCase();
  if (text.includes("shivling") || text.includes("lingam")) return "shivling";
  if (text.includes("yantra")) return "shree-yantra";
  if (
    text.includes("ganesh") ||
    text.includes("shiva") ||
    text.includes("krishna") ||
    text.includes("buddha") ||
    text.includes("lakshmi") ||
    text.includes("mahaveer") ||
    text.includes("parshvanath") ||
    text.includes("saraswati") ||
    text.includes("hanuman") ||
    text.includes("durga") ||
    text.includes("kali") ||
    text.includes("balaji") ||
    text.includes("ram-darbar")
  ) {
    return "god-statues";
  }
  return "crystal-statues";
}

async function main() {
  const args = process.argv.slice(2);
  const mode = args[0] || "--status";
  const countArg = Number(args[1] || 1);

  const token = await getValidToken();

  if (mode === "--status") {
    const user = await apiRequest("GET", "/v5/user_account", token);
    const boards = await apiRequest("GET", "/v5/boards?page_size=50", token);
    console.log("✅ Pinterest Connected Account:", user.username, `(${user.account_type})`);
    console.log(`📋 Existing Boards (${(boards.items || []).length}):`);
    (boards.items || []).forEach((b) => console.log(`   - ${b.name} (ID: ${b.id}, Pins: ${b.pin_count})`));
    return;
  }

  if (mode === "--ensure-boards") {
    const map = await ensureBoards(token);
    console.log("✅ All category boards ready:", map);
    return;
  }

  if (mode === "--pin-products" || mode === "--pin-blogs") {
    const boardMap = await ensureBoards(token);
    const posted = loadJson(POSTED_PATH, { products: [], blogs: [] });

    if (mode === "--pin-products") {
      const unpinned = FALLBACK_PRODUCTS.filter((p) => {
        const slug = p.slug || p._id;
        const imgPath = path.resolve(__dirname, `../public/images/${slug}.webp`);
        return !posted.products.includes(slug) && fs.existsSync(imgPath);
      }).slice(0, countArg);

      if (unpinned.length === 0) {
        console.log("ℹ️ All products with local images have already been pinned!");
        return;
      }

      for (const prod of unpinned) {
        const slug = prod.slug || prod._id;
        const boardKey = getBoardKeyForProduct(prod);
        const boardId = boardMap[boardKey];
        const cleanName = String(prod.name || "").split("|")[0].trim();
        const title = `${cleanName} | Handcrafted in Jaipur`.slice(0, 100);
        const rawDesc = String(prod.detail || prod.description || prod.name).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        const description = `${rawDesc.slice(0, 380)} #CrystalJaipuria #GemstoneStatues #NaturalCrystal #JaipurHandicraft #VastuDecor`.slice(0, 500);
        const altText = `${cleanName} handcrafted from 100% natural earth-mined gemstone by Crystal Jaipuria, Jaipur.`.slice(0, 500);

        const pinImgPath = path.resolve(__dirname, `../pinterest-pins/${slug}.jpg`);
        if (!fs.existsSync(pinImgPath)) {
          await generatePinForProduct(prod, pinImgPath);
        }
        const imgBase64 = fs.readFileSync(pinImgPath).toString("base64");

        const pinRes = await apiRequest("POST", "/v5/pins", token, {
          board_id: boardId,
          title,
          description,
          alt_text: altText,
          link: `${BASE_URL}/product/${slug}`,
          media_source: {
            source_type: "image_base64",
            content_type: "image/jpeg",
            data: imgBase64,
          },
        });
        console.log(`✅ Pinned Product${IS_SANDBOX ? " [SANDBOX]" : ""}: ${cleanName} -> Pin ID: ${pinRes.id} (Board: ${boardKey})`);
        if (!IS_SANDBOX) {
          posted.products.push(slug);
          saveJson(POSTED_PATH, posted);
        }
      }
    }

    if (mode === "--pin-blogs") {
      const unpinned = FALLBACK_BLOGS.filter((b) => !posted.blogs.includes(b.slug)).slice(0, countArg);
      if (unpinned.length === 0) {
        console.log("ℹ️ All blogs have already been pinned!");
        return;
      }

      for (const blog of unpinned) {
        const rawImg = blog.coverImage?.url || "/Gemstone.webp";
        const imgUrl = rawImg.startsWith("http") ? rawImg : `${BASE_URL}${rawImg}`;
        const pinRes = await apiRequest("POST", "/v5/pins", token, {
          board_id: boardMap.blogs,
          title: String(blog.title).slice(0, 100),
          description: `${String(blog.metaDescription || blog.description || "").slice(0, 380)} #GemstoneGuide #CrystalJaipuria #JaipurCraftsmanship`.slice(0, 500),
          link: `${BASE_URL}/blog/${blog.slug}`,
          media_source: {
            source_type: "image_url",
            url: imgUrl,
          },
        });
        console.log(`✅ Pinned Blog${IS_SANDBOX ? " [SANDBOX]" : ""}: ${blog.title} -> Pin ID: ${pinRes.id}`);
        if (!IS_SANDBOX) {
          posted.blogs.push(blog.slug);
          saveJson(POSTED_PATH, posted);
        }
      }
    }
  }
}

main().catch((err) => {
  console.error("❌ Pinterest Manager Error:", err.message);
  process.exit(1);
});
