<p align="center">
  <img src="docs/images/banner.png" alt="uPrint AI: design print products with any AI agent, live in the uPrint studio" width="100%">
</p>

<p align="center">
  <b>Let Claude, ChatGPT, Cursor or any MCP-capable AI agent design business cards, flyers, bags, mugs and stickers directly in the uPrint studio, while the customer watches.</b>
</p>

<p align="center">
  <a href="docs/MANUAL.md">User manual</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#connect-your-agent">Connect your agent</a> ·
  <a href="#tools">Tools</a> ·
  <a href="#security">Security</a>
</p>

---

## What it does

The customer opens a product in the uPrint studio and clicks **Connect your AI**. They give the pairing code to their own AI agent and describe what they want. The agent then designs the product in their studio: it lays out text and shapes, places logos, generates artwork, picks a print-safe palette and checks that everything will print well.

The customer sees every change as it happens and can undo any of it. When the agent is done, it asks the customer to review. The customer adds the design to the cart and pays. **The agent can never order or pay.**

<p align="center">
  <img src="docs/images/03-studio-designed.png" alt="The uPrint studio with a business card designed by an AI agent, the AI connected button in the top bar" width="100%">
  <br><sub>A business card designed by an agent in one conversation: front from a template, back laid out from scratch with an SVG logo and Arabic calligraphy.</sub>
</p>

### Highlights

- **Works with any agent.** It uses one standard MCP connector: Claude (web, desktop and Code), ChatGPT, Cursor, VS Code Copilot, Windsurf, Gemini CLI, Codex CLI and others.
- **Live and reversible.** Changes appear in the customer's open studio within a second, and the studio's Undo covers them.
- **The agent sees its work.** Every change returns a preview picture, so the agent can check alignment and balance and fix them.
- **Print-aware.** `check_print` flags anything outside the safe margin, text that is too small, overlapping text, hairlines and blurry pictures, layer by layer.
- **Bilingual.** The studio is in English and Arabic, with right-to-left text, Arabic fonts and calligraphy.
- **Safe by design.** Pairing codes work once and expire. Sessions are tied to one studio tab, and nothing the agent sends is trusted until the browser has checked it.

| What the agent sees after each change | |
|---|---|
| <img src="docs/images/preview-front.jpg" alt="Agent preview of the front"> | <img src="docs/images/preview-back.jpg" alt="Agent preview of the back"> |

## Quick start

1. **Run uPrint.** The connector lives in the uPrint web app at `/api/mcp`. For local development this is `http://localhost:3000/api/mcp`.
2. **Add the connector to your agent.** See [Connect your agent](#connect-your-agent) below; you only do this once.
3. **Open a product in the studio** and click **Connect your AI** → **Get a pairing code**.

   <img src="docs/images/01-connect-dialog.png" alt="The Connect your AI dialog with a pairing code, the connector address and setup steps" width="720">

4. **Tell your agent:**

   > Connect to my uPrint studio with code `KSH-5TP` and design a warm, minimal business card for Sahara Coffee. Use desert colours and put our name in Arabic on the back.

5. **Watch it design, then review.** When the agent finishes, a note appears with a **Check and order** button.

   <img src="docs/images/04-review-note.png" alt="The agent's review note in the studio with Check and order and Dismiss buttons" width="720">

## Connect your agent

The connector address is `https://<your uPrint site>/api/mcp`. For local development, use `http://localhost:3000/api/mcp`.

> [!NOTE]
> Agents that run in the cloud (Claude.ai, ChatGPT) can only reach a public `https` address. While uPrint runs on `localhost`, use an agent that runs on your own computer: Claude Code, Claude Desktop, Cursor or VS Code.

| Agent | Setup |
|---|---|
| **Claude Code** | Install this plugin (below), or `claude mcp add --transport http uprint http://localhost:3000/api/mcp` |
| **Claude Desktop** | Add the [local server](#local-stdio-server) to `claude_desktop_config.json`, or use Settings → Connectors once the site is public. |
| **Claude.ai** | Settings → Connectors → *Add custom connector* → paste the address. No sign-in is needed. |
| **ChatGPT** | Settings → Apps & Connectors → Advanced → turn on *Developer mode* → *Create* → paste the address, authentication *None*. |
| **Cursor** | `~/.cursor/mcp.json` → `{"mcpServers":{"uprint":{"url":"http://localhost:3000/api/mcp"}}}` |
| **VS Code (Copilot)** | `.vscode/mcp.json` → `{"servers":{"uprint":{"type":"http","url":"http://localhost:3000/api/mcp"}}}` |
| **Windsurf, Gemini CLI, Codex CLI, others** | Add a remote MCP server (Streamable HTTP) with the address. If the agent only runs local servers, use the [local server](#local-stdio-server). |

Step-by-step instructions for each agent are in the [user manual](docs/MANUAL.md#2-connect-your-ai-agent).

### Claude Code plugin

This repository is a Claude Code plugin and its own marketplace. Installing it gives you:

- the uPrint MCP server
- the **uprint-design** skill, which teaches the agent print rules and layout craft
- the **/uprint:design** command

```text
/plugin marketplace add MahmudEG/uprint-plugin
/plugin install uprint@uprint
```

Then run:

```text
/uprint:design KSH-5TP a bold business card for Sahara Coffee, gold and dark brown
```

The plugin talks to `http://localhost:3000` by default. To point it at another site, set `UPRINT_URL`, for example `UPRINT_URL=https://uprint.example`.

### Local (stdio) server

[`server/uprint-mcp.mjs`](server/uprint-mcp.mjs) is for agents that start local processes. It has no dependencies and needs Node 18 or newer. It forwards every message to the site, so it always offers exactly the same tools as the hosted connector.

```json
{
  "mcpServers": {
    "uprint": {
      "command": "node",
      "args": ["C:/path/to/uprint-plugin/server/uprint-mcp.mjs"],
      "env": { "UPRINT_URL": "http://localhost:3000" }
    }
  }
}
```

## How it works

```mermaid
sequenceDiagram
    participant C as Customer (studio tab)
    participant S as uPrint site
    participant A as AI agent
    C->>S: Connect your AI → pairing code
    C-->>A: "Connect with code KSH-5TP and design …"
    A->>S: connect(code) via /api/mcp
    S-->>A: session token + product spec
    loop every change
        A->>S: tool call (add_text, apply_template, …)
        S->>C: command queued for the open studio
        C->>C: carries it out with the editor's own code
        C->>S: result + preview picture
        S-->>A: result + preview picture
    end
    A->>S: request_review(note)
    S->>C: "Your AI says the design is ready"
    C->>C: Check and order → cart → pay
```

The browser is the only copy of the design. The agent's commands run with the same code the customer's own clicks use, so fonts, right-to-left text, templates and print checks behave the same either way.

## Tools

| Tool | What it does |
|---|---|
| `connect` | Redeems the pairing code. Returns a session token and the product's print spec. |
| `get_design_guide` | Covers coordinates, print rules, fonts and the recommended workflow. |
| `list_products`, `get_product` | The catalogue: print sizes, safe margins, options and prices. |
| `get_design` | Both sides' layers, the options, the price and a preview picture. |
| `check_print` | Print problems for each layer: safe margin, small text, overlaps, thin lines, low dpi and empty sides. |
| `list_templates`, `apply_template`, `apply_palette` | Ready-made layouts and print-safe palettes. |
| `set_details` | The business name, person, phones, email, website and location that templates use. |
| `add_text`, `add_shape`, `add_image` | Add layers. Images can be SVG or base64 PNG, JPEG or WebP. |
| `generate_artwork` | uPrint draws vector artwork (logo, pattern or illustration) from a description. |
| `update_layer`, `remove_layer`, `arrange_layer` | Edit, delete or reorder layers by id. |
| `set_background`, `replace_design`, `clear_side`, `set_side` | Whole-side changes. |
| `set_options`, `get_quote` | Paper, sides and quantity, priced in LYD. |
| `undo`, `redo` | Step back or forward through the studio's history. |
| `request_review` | Shows the customer a note with **Check and order**. |

The full reference, with every argument, is in the [manual](docs/MANUAL.md#7-tool-reference).

## Security

- **Pairing codes** are 6 characters, work once and expire after 30 minutes. Each caller gets at most 10 attempts per 10 minutes.
- **Scope:** a session reaches one studio tab and one product. It has no access to orders, accounts, the order desk or payments.
- **Customer control:** **Disconnect** or **New code** cuts the agent off at once. Sessions nobody uses for 12 hours are deleted along with their files.
- **Input checks:** pictures are size-limited and checked by type, and SVGs are cleaned of scripts and outside links. Every argument is checked again in the browser before it touches the design.

## Repository layout

```text
.claude-plugin/
  plugin.json          Claude Code plugin manifest
  marketplace.json     lets this repository be added as a plugin marketplace
.mcp.json              starts the local MCP server for Claude Code
server/uprint-mcp.mjs  local stdio server; forwards to <site>/api/mcp
skills/uprint-design/  the skill: print rules, layout craft, workflow
commands/design.md     the /uprint:design command
docs/MANUAL.md         user manual
docs/images/           logo, banner and screenshots
```

The connector itself (`/api/mcp`, the pairing sessions and the studio's "Connect your AI" button) is part of the uPrint web app.

## Requirements

- A running uPrint site. The connector is built into it.
- Node.js 18 or newer, only for the local stdio server.
- Optionally, `ANTHROPIC_API_KEY` set on the uPrint server, so `generate_artwork` draws real artwork. Without it, demo artwork is returned.

## License

[MIT](LICENSE) © 2026 MahmudEG. The uPrint name and logo are the property of uPrint and are not covered by this license.
