const http = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const host = "127.0.0.1";
const port = 3001;
const inputOrigin = "http://127.0.0.1:3000";
const configPath = path.join(__dirname, "../input/localstorage.json");
const maxBodyBytes = 8192;

function validateConfig(config) {
  if (config === null || typeof config !== "object" || Array.isArray(config)) {
    throw new TypeError("The input JSON config must be an object of key-value pairs.");
  }

  for (const [key, value] of Object.entries(config)) {
    if (!key.trim() || typeof value !== "string") {
      throw new TypeError(`Invalid input config entry: "${key}".`);
    }
  }

  return config;
}

function sendText(response, status, message, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    ...headers,
  });
  response.end(message);
}

async function startServer() {
  const configText = await readFile(configPath, "utf8");
  const storageConfig = validateConfig(JSON.parse(configText));

  const server = http.createServer(async (request, response) => {
    const origin = request.headers.origin;
    if (origin && origin !== inputOrigin) {
      sendText(response, 403, "Requests are allowed only from the local input page");
      return;
    }

    const corsHeaders = origin === inputOrigin
      ? {
          "Access-Control-Allow-Origin": inputOrigin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          Vary: "Origin",
        }
      : {};

    if (request.url === "/" && request.method === "GET") {
      sendText(response, 200, "Online at /webhook");
      return;
    }

    if (request.url !== "/webhook") {
      sendText(response, 404, "Not found", corsHeaders);
      return;
    }

    if (request.method === "OPTIONS") {
      response.writeHead(204, corsHeaders);
      response.end();
      return;
    }

    if (request.method !== "POST") {
      sendText(response, 405, "Use POST for webhook payloads", {
        ...corsHeaders,
        Allow: "POST, OPTIONS",
      });
      return;
    }

    if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
      sendText(response, 415, "Expected application/json", corsHeaders);
      return;
    }

    try {
      const chunks = [];
      let bodySize = 0;
      let bodyTooLarge = false;
      for await (const chunk of request) {
        bodySize += chunk.length;
        if (bodySize > maxBodyBytes) {
          bodyTooLarge = true;
        } else if (!bodyTooLarge) {
          chunks.push(chunk);
        }
      }

      if (bodyTooLarge) {
        sendText(response, 413, "Webhook payload is too large", corsHeaders);
        return;
      }

      let values;
      try {
        values = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        sendText(response, 400, "Invalid JSON", corsHeaders);
        return;
      }

      if (values === null || typeof values !== "object" || Array.isArray(values)) {
        sendText(response, 400, "Expected an object of configured practice values", corsHeaders);
        return;
      }

      const entries = Object.entries(values);
      if (
        entries.length === 0 ||
        entries.some(([key, value]) => !Object.hasOwn(storageConfig, key) || typeof value !== "string")
      ) {
        sendText(response, 400, "Only configured string values are accepted", corsHeaders);
        return;
      }

      const receivedAt = new Date().toISOString();
      console.log(`[${receivedAt}] Information values received:`, values);
      response.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders,
      });
      response.end(JSON.stringify({ ok: true, receivedAt, keys: entries.map(([key]) => key) }));
    } catch (error) {
      console.error("Could not process receiving values:", error);
      sendText(response, 500, "Could not process the local webhook request", corsHeaders);
    }
  });

  server.listen(port, host, () => {
    console.log(`Local output webhook listening at http://${host}:${port}/webhook`);
  });
}

startServer().catch((error) => {
  console.error("Could not start the output webhook:", error);
  process.exitCode = 1;
});
