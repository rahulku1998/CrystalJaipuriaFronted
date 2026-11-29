import fs from "fs";
import path from "path";
import http from "http";
import https from "https";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CREDS_PATH = path.resolve(__dirname, "../pinterest-credentials.json");
const TOKENS_PATH = path.resolve(__dirname, "../pinterest-tokens.json");

if (!fs.existsSync(CREDS_PATH)) {
  console.error("❌ Missing pinterest-credentials.json in project root.");
  process.exit(1);
}

const creds = JSON.parse(fs.readFileSync(CREDS_PATH, "utf8"));
const { appId, appSecret, redirectUri } = creds;

const SCOPES = [
  "boards:read",
  "boards:write",
  "pins:read",
  "pins:write",
  "user_accounts:read",
].join(",");

const authUrl =
  `https://www.pinterest.com/oauth/` +
  `?client_id=${encodeURIComponent(appId)}` +
  `&redirect_uri=${encodeURIComponent(redirectUri)}` +
  `&response_type=code` +
  `&scope=${encodeURIComponent(SCOPES)}` +
  `&state=cj_pinterest_auth`;

function exchangeCodeForToken(code) {
  return new Promise((resolve, reject) => {
    const basicAuth = Buffer.from(`${appId}:${appSecret}`).toString("base64");
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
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
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300 && parsed.access_token) {
              resolve(parsed);
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${data}`));
            }
          } catch (e) {
            reject(new Error(`Parse error: ${data}`));
          }
        });
      }
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, "http://localhost:8787");
  if (urlObj.pathname !== "/callback") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const code = urlObj.searchParams.get("code");
  const error = urlObj.searchParams.get("error");

  if (error || !code) {
    res.writeHead(400, { "Content-Type": "text/html" });
    res.end(`<h2>Authorization Failed</h2><p>${error || "Missing code parameter"}</p>`);
    console.error("❌ Pinterest OAuth error:", error || "No code returned");
    server.close();
    process.exit(1);
  }

  try {
    const tokenData = await exchangeCodeForToken(code);
    const saved = {
      ...tokenData,
      obtainedAt: Date.now(),
    };
    fs.writeFileSync(TOKENS_PATH, JSON.stringify(saved, null, 2), "utf8");
    console.log("✅ Pinterest Access & Refresh Tokens saved to pinterest-tokens.json!");

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:60px auto;padding:32px;border:1px solid #e2e8f0;border-radius:16px;text-align:center;">
        <h1 style="color:#15803d;">Pinterest Connected Successfully!</h1>
        <p style="color:#475569;">Crystal Jaipuria Catalog Manager is now authorized with <strong>boards:read, boards:write, pins:read, pins:write</strong>.</p>
        <p style="color:#64748b;font-size:13px;">You can close this tab and return to your terminal.</p>
      </div>
    `);
  } catch (err) {
    console.error("❌ Token exchange failed:", err.message);
    res.writeHead(500, { "Content-Type": "text/html" });
    res.end(`<h2>Token Exchange Failed</h2><pre>${err.message}</pre>`);
  } finally {
    setTimeout(() => {
      server.close();
      process.exit(0);
    }, 500);
  }
});

server.listen(8787, () => {
  console.log("🚀 Pinterest OAuth Callback Server listening on http://localhost:8787/callback");
  console.log("\n👉 Open this URL in your browser & click 'Give access':\n");
  console.log(authUrl);
  console.log("\nWaiting for authorization...");
});
