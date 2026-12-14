const http = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const host = "127.0.0.1";
const port = 3000;
const pagePath = path.join(__dirname, "index.html");
const configPath = path.join(__dirname, "localstorage.json");
const faviconPath = path.join(__dirname, "favicon.png");
const managedKeysKey = "__localstorage_demo_managed_keys__";

function validateConfig(config) {
  if (config === null || typeof config !== "object" || Array.isArray(config)) {
    throw new TypeError("The JSON config must be an object of key-value pairs.");
  }

  for (const [key, value] of Object.entries(config)) {
    if (!key.trim() || key === managedKeysKey) {
      throw new TypeError(`Invalid localStorage key in config: "${key}".`);
    }
    if (typeof value !== "string") {
      throw new TypeError(`The value for "${key}" must be a string.`);
    }
  }

  return config;
}

function serializeForScript(value) {
  const escapedCharacters = {
    "<": "\\u003c",
    ">": "\\u003e",
    "&": "\\u0026",
    "\u2028": "\\u2028",
    "\u2029": "\\u2029",
  };
  return JSON.stringify(value).replace(
    /[<>&\u2028\u2029]/g,
    (character) => escapedCharacters[character],
  );
}

async function startServer() {
  const configText = await readFile(configPath, "utf8");
  const storageConfig = validateConfig(JSON.parse(configText));

  const server = http.createServer(async (request, response) => {
    if (request.method !== "GET") {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    if (request.url === "/favicon.png") {
      try {
        const favicon = await readFile(faviconPath);
        response.writeHead(200, { "Content-Type": "image/png" });
        response.end(favicon);
      } catch (error) {
        console.error("Could not read the favicon:", error);
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Could not load the favicon");
      }
      return;
    }

    if (!["/", "/index.html"].includes(request.url)) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    try {
      const template = await readFile(pagePath, "utf8");
      const page = template.replace(
        "__LOCALSTORAGE_CONFIG__",
        serializeForScript(storageConfig),
      );
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(page);
    } catch (error) {
      console.error("Could not read the demo page:", error);
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Could not load the demo page");
    }
  });

  server.listen(port, host, () => {
    console.log(`LocalStorage demo running at http://${host}:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Could not start the LocalStorage demo:", error);
  process.exitCode = 1;
});