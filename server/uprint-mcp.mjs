#!/usr/bin/env node
/**
 * uPrint MCP server for agents that start local (stdio) servers: Claude Code, Claude Desktop,
 * Cursor, VS Code, Windsurf, Gemini CLI, Codex CLI …
 *
 * It has no tools of its own: every message is forwarded to the uPrint site's MCP endpoint
 * (UPRINT_URL/api/mcp), so the local plugin and the hosted connector always offer the same tools.
 * No dependencies; needs Node 18 or newer.
 *
 *   UPRINT_URL   the uPrint site, e.g. https://uprint.ly (default http://localhost:3000)
 */

import { createInterface } from "node:readline";

const BASE = (process.env.UPRINT_URL || "http://localhost:3000").replace(/\/+$/, "");
const ENDPOINT = `${BASE}/api/mcp`;
const TIMEOUT = 120_000;

let sessionId = null;

const send = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);
const log = (...parts) => process.stderr.write(`[uprint-mcp] ${parts.join(" ")}\n`);

async function forward(message) {
  const ids = (Array.isArray(message) ? message : [message]).filter((m) => m && m.method && m.id !== undefined && m.id !== null).map((m) => m.id);
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(sessionId && { "Mcp-Session-Id": sessionId }),
      },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const issued = response.headers.get("mcp-session-id");
    if (issued) sessionId = issued;
    if (response.status === 202 || response.status === 204) return;
    const text = await response.text();
    if (!text) return;
    const body = JSON.parse(text);
    for (const item of Array.isArray(body) ? body : [body]) send(item);
  } catch (error) {
    log(`request to ${ENDPOINT} failed:`, error?.message ?? error);
    for (const id of ids) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32000, message: `Could not reach uPrint at ${BASE}. Check UPRINT_URL and that the site is running. (${error?.message ?? "network error"})` },
      });
    }
  }
}

const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
input.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let message;
  try {
    message = JSON.parse(trimmed);
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }
  // Each message is sent on its own, so a slow tool call never holds up the others
  forward(message);
});
input.on("close", () => setTimeout(() => process.exit(0), 200));

log(`forwarding to ${ENDPOINT}`);
