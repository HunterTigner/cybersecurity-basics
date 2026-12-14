# Safety rules

This is a local educational lab for understanding browser storage and HTTP
requests. It is designed for synthetic practice values, not for harvesting or
transmitting real credentials.

## Allowed practice

- Use the included fake `token` and `uuid`, or other values you invented for
  this lab.
- Inspect storage on this demo page or on websites you own or are explicitly
  authorized to test.
- Keep both servers on the local machine and use the provided local receiver.

## Do not

- Do not copy real passwords, session cookies, API keys, access tokens, or
  personal data into the practice config.
- Do not use the project to read storage from an unrelated website or another
  person's browser.
- Do not replace the local receiver URL with a public or third-party webhook.
- Do not expose the output server through a tunnel, port forwarding, or a
  public network interface.
- Do not publish terminal output containing sensitive values.

## Technical limits

The receiver binds to `127.0.0.1` and validates submitted keys against
`subject/input/localstorage.json`. It limits request bodies to 8 KiB and
restricts browser-origin requests to the local input page. These are useful
lab guardrails, not a substitute for authentication: other programs running
on the same computer can still contact a loopback server, and terminal output
may be retained by the shell.

If a real credential is accidentally used, stop both servers, remove it from
the practice config and terminal history where possible, and rotate that
credential with its owner.
