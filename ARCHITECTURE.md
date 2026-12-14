# Architecture

This project has two Node.js servers that communicate only within the local
machine during the practice flow.

## Components

| Component | Address | Responsibility |
| --- | --- | --- |
| Input server | `http://127.0.0.1:3000` | Reads the practice JSON at startup and serves the input page |
| Browser page | `http://127.0.0.1:3000` | Sets configured values in this origin's `localStorage`; offers console and send examples |
| Output receiver | `http://127.0.0.1:3001/webhook` | Validates and prints practice payloads to its terminal |

## Request flow

1. The input server reads `subject/input/localstorage.json`.
2. The browser loads the page from `127.0.0.1:3000`; the page writes those
   configured sample values to that origin's `localStorage`.
3. The user can print values in DevTools or explicitly click the send button.
4. The page sends a JSON `POST` to the output receiver on port 3001.
5. The receiver checks the payload against the configured keys and writes a
   timestamped entry to standard output. It does not save a feed to disk.

## Receiver checks

- Binds to `127.0.0.1:3001`, not a public network interface.
- Accepts only JSON objects containing configured keys with string values.
- Rejects empty payloads and bodies larger than 8 KiB.
- For browser requests with an `Origin` header, allows only
  `http://127.0.0.1:3000`.
- Does not provide a configurable external webhook destination.

The origin check is a browser cross-origin restriction, not authentication.
Local programs can contact a loopback service, so this demo should not be
treated as a production webhook service.

## Running

Run these commands from the project root in separate terminals:

```sh
npm run start:input
npm run start:output
```

Restart both servers after changing configured keys so both use the same
allowlist.
