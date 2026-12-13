<p align="center"><img src="images/logo.png" alt="uPrint AI plugin" width="420"></p>

# uPrint AI plugin: user manual

This manual covers designing a print product with your own AI agent in the uPrint studio, from connecting the agent to placing the order. Sections 1–6 are for customers. Sections 7–9 are a reference for agent builders and the uPrint team.

**Contents**

1. [What you need](#1-what-you-need)
2. [Connect your AI agent](#2-connect-your-ai-agent)
3. [Start a session in the studio](#3-start-a-session-in-the-studio)
4. [Design with your agent](#4-design-with-your-agent)
5. [Review and order](#5-review-and-order)
6. [Managing the connection](#6-managing-the-connection)
7. [Tool reference](#7-tool-reference)
8. [Design rules the agent follows](#8-design-rules-the-agent-follows)
9. [For the uPrint team](#9-for-the-uprint-team)
10. [Troubleshooting](#10-troubleshooting)
11. [FAQ](#11-faq)

---

## 1. What you need

- **The uPrint site open in a browser**, on the product you want to design. The studio tab must stay open while the agent works.
- **An AI agent that supports MCP** (Model Context Protocol) connectors. Section 2 covers Claude Code, Claude Desktop, Claude.ai, ChatGPT, Cursor and VS Code.
- **The connector address:** `<uPrint site>/api/mcp`. For local development this is `http://localhost:3000/api/mcp`.

> [!IMPORTANT]
> Agents that run in the cloud (Claude.ai, ChatGPT) can only reach a public `https` address. While uPrint runs on `localhost`, use an agent that runs on your own computer: Claude Code, Claude Desktop with the local server, Cursor or VS Code.

## 2. Connect your AI agent

You only do this once per agent.

### Claude Code: plugin (recommended)

The plugin adds the connector, a design skill and the `/uprint:design` command.

```text
/plugin marketplace add MahmudEG/uprint-plugin
/plugin install uprint@uprint
```

Restart Claude Code if it asks you to. To check the connection, run `/mcp`; **uprint** should be listed as connected.

The plugin uses `http://localhost:3000` by default. To use another site, set `UPRINT_URL` before starting Claude Code:

```powershell
$env:UPRINT_URL = "https://uprint.example"
```

### Claude Code: connector only

```text
claude mcp add --transport http uprint http://localhost:3000/api/mcp
```

### Claude Desktop

1. Open **Settings → Developer → Edit Config**. This opens `claude_desktop_config.json`.
2. Add the local server. Change the path to where you saved this repository:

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

3. Restart Claude Desktop. **uprint** appears in the tools menu of a new chat.

Once uPrint is on a public `https` address, you can use **Settings → Connectors → Add custom connector** with the address instead.

### Claude.ai (web and mobile)

This needs a public `https` address.

1. **Settings → Connectors → Add custom connector.**
2. Name: `uPrint`. URL: `https://<site>/api/mcp`. Leave authentication empty.
3. In a chat, turn on the uPrint connector from the tools menu.

### ChatGPT

This needs a public `https` address.

1. **Settings → Apps & Connectors → Advanced settings**, and turn on **Developer mode**.
2. **Create** a connector. Name: `uPrint`. MCP server URL: `https://<site>/api/mcp`. Authentication: **None**.
3. In a chat, choose **Developer mode** from the tools menu and turn on uPrint.

### Cursor

Add the connector to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{ "mcpServers": { "uprint": { "url": "http://localhost:3000/api/mcp" } } }
```

### VS Code (GitHub Copilot, agent mode)

Add the connector to `.vscode/mcp.json`:

```json
{ "servers": { "uprint": { "type": "http", "url": "http://localhost:3000/api/mcp" } } }
```

### Other agents

Add a **remote MCP server** with the **Streamable HTTP** transport and the connector address. This works for Windsurf, Gemini CLI, Codex CLI and others. If the agent can only start local programs, use the local server command shown under [Claude Desktop](#claude-desktop).

## 3. Start a session in the studio

1. Open the product in the uPrint shop and go to the **Design** step.
2. Click **Connect your AI** in the top bar.
3. Click **Get a pairing code**.

<p align="center"><img src="images/01-connect-dialog.png" alt="Connect your AI dialog" width="820"></p>

The dialog shows:

| | |
|---|---|
| **Pairing code** | 6 characters, e.g. `KSH-5TP`. It works **once** and expires after **30 minutes**. Click **New code** for a fresh one. |
| **Connector address** | What you add to your agent in section 2. Use the **Copy** buttons. |
| **Then tell your AI** | A ready-made sentence with your code. Copy it, paste it into your agent and finish the sentence with what you want. |

When the agent connects, the button changes to **AI connected**:

<p align="center"><img src="images/02-connected.png" alt="AI connected" width="820"></p>

The studio is fully bilingual. In Arabic the same dialog reads right to left:

<p align="center"><img src="images/06-connect-dialog-ar.png" alt="The Connect your AI dialog in Arabic" width="820"></p>

## 4. Design with your agent

Tell the agent what you want in plain language, in English or Arabic. The more it knows, the fewer questions it asks:

- **The business:** name, person, job title, phone numbers (say which are on WhatsApp), email, website and location.
- **The mood:** for example "minimal and premium", "playful", "traditional with Arabic calligraphy", or colours you like.
- **Which sides:** front only, or front and back.
- **Anything to include:** a logo (attach it to the chat, preferably as SVG), a slogan or a QR code.

### Example prompts

> Connect to my uPrint studio with code KSH-5TP. Design a business card for Sahara Coffee: Layla Ben Ali, Head Roaster, 091 555 0142 (WhatsApp), hello@saharacoffee.ly, saharacoffee.ly, Tripoli. Warm desert colours. On the back, a coffee bean mark with the name in English and in Arabic calligraphy.

> اتصل باستوديو uPrint الخاص بي بالرمز KSH-5TP وصمّم كوباً لمقهى "ركن القهوة" بخط الرقعة وألوان ترابية.

> Use code KSH-5TP. Make a flyer for our summer sale: 30% off, 1–15 July, big headline, our logo (attached) at the top.

### What you see while it works

- **AI is designing…** shows at the bottom of the page while the agent's changes are being applied.
- Every change appears in the editor, in the mockup and in the 3D preview straight away.
- The agent gets a picture of the design after each change. It uses the picture to fix alignment and spacing, the way a designer would.

### You stay in control

- You can keep editing while the agent works. Drag things, change text, pick a template; the agent sees your changes the next time it looks.
- **Undo** (Ctrl+Z) takes back any change, whether you made it or the agent did.
- You can also tell the agent to change things: "make the name bigger", "try the Olive palette", "move the phone numbers to the back".

### What the agent checks before it hands back

Before it says the design is ready, the agent runs uPrint's print check and fixes anything it reports. The check covers:

- **Safe margin:** text and logos must stay inside the margin (usually 4–5 mm from the cut).
- **Size:** text must be big enough to read in print (about 7 pt or more), and lines must be thick enough to print.
- **Overlaps:** text must not overlap other text.
- **Picture quality:** pictures must be sharp enough at their printed size.
- **Empty sides:** both sides of a two-sided product must have a design.

A passing check looks like this:

```json
{"ready":true,"problems":{"front":[],"back":[]},"next":"Ready to print. Call request_review."}
```

## 5. Review and order

When the agent is done, a note appears with its message to you:

<p align="center"><img src="images/04-review-note.png" alt="Review note from the agent" width="820"></p>

- **Check and order** takes you to **Review & order**, where you see both sides, the mockup, the options and the total.
- **Dismiss** hides the note so you can keep editing.

<p align="center"><img src="images/05-review-step.png" alt="Review and order step" width="820"></p>

Check the spelling, phone numbers and email carefully. Then click **Order now** or **Add to cart**. Payment and delivery work exactly as for any other uPrint order, and the uPrint team checks every file before printing.

> [!NOTE]
> The agent cannot add to the cart, order or pay. Only you can do that, from the studio.

## 6. Managing the connection

| You want to … | Do this |
|---|---|
| Stop the agent | **AI connected → Disconnect.** The agent is cut off at once. |
| Connect a different agent | **Disconnect**, then **Get a pairing code** again. |
| Get a new code (the old one expired or was shared by mistake) | **New code** in the dialog. Any agent using the old session is disconnected. |
| Reload the page | The connection carries on in the same tab. |
| Close the tab | The agent's next change fails with "studio page is not open". Reopen the studio in the same tab and it resumes, or start a new code. |
| Undo the agent's work | **Undo** in the top bar, or ask the agent to `undo`. |

Connections nobody uses for 12 hours are removed automatically.

## 7. Tool reference

This section is for people building or debugging agents. The agent reads the same information from the tool descriptions.

**Coordinates.** Each side is **1000 units wide**. Its height is `1000 × print height ÷ print width`, reported as `designHeight`. `x` and `y` are the **centre** of a layer, and `y` grows downward. `rotation` is in degrees. `unitsPerMm = 1000 ÷ print width in mm`; a 90 × 50 mm card is 1000 × 556 units at 11.1 units per mm. Colours are hex, such as `#15163f`.

**Common arguments.**

- `session`: the token `connect` returned. You can leave it out when the client keeps the MCP session (`Mcp-Session-Id`). Some clients can send it as a header instead: `Authorization: Bearer upa_…`.
- `side`: `front` or `back`. Defaults to the side open in the studio.
- `preview`: defaults to `true`. Set it to `false` to skip the picture.

### Connection and catalogue

| Tool | Arguments | Returns |
|---|---|---|
| `connect` | `code` | `session` token, product spec (print area, `safeMm`, `bleedMm`, folds, `unitsPerMm`, options, prices), `studioOpen` |
| `get_design_guide` | — | Print and layout rules as text |
| `list_products` | — | Every product: slug, name, print area, two-sided option, options, quantities |
| `get_product` | `slug` | The full spec for one product, with prices for each quantity |
| `get_quote` | `slug?`, `selection?`, `qty?` | Unit price and total in LYD. Defaults to what is chosen in the studio. |

### Reading and checking

| Tool | Arguments | Returns |
|---|---|---|
| `get_design` | `side?`, `preview?` | Product, options, price, both sides' layers (id, position, size, bounds, text, colours, dpi), details, palette, plus a picture |
| `check_print` | — | `ready`, and the `problems` on each side, each with a layer `id` and what to do |
| `list_templates` | — | Template ids (`svg:…` from the uPrint team, `builtin:…`), palettes with their colours |

### Building the design

| Tool | Arguments |
|---|---|
| `set_details` | `name`, `person`, `title`, `phones[{number, whatsapp}]`, `email`, `website`, `facebook`, `location`. Only the fields given change. |
| `apply_template` | `id`, `side?`. A template with `withBack` also fills the back. |
| `apply_palette` | `id` |
| `add_text` | `text` (use `\n` for new lines), `font` (`display`, `body`, `mono`, `lalezar`, `ruqaa`), `size`, `color`, `align`, `lineHeight`, `spacing`, `outline{color,width}`, `fit` (defaults to true: shrinks to fit the safe area), `x`, `y`, `rotation`, `opacity` |
| `add_shape` | `shape` (`rect`, `ellipse`, `triangle`, `star`, `burst`, `hexagon`, `heart`, `arrow`, `line`), `w`, `h`, `fill`, `stroke`, `strokeWidth`, `radius`, `x`, `y`, `rotation`, `opacity` |
| `add_image` | `svg` **or** `data` (base64) with `mimeType` (`image/png`, `image/jpeg`, `image/webp`), `name`, `w`, `x`, `y`, `rotation`. 8 MB at most. |
| `generate_artwork` | `prompt`, `style` (`logo`, `pattern`, `illustration`), `place` (defaults to true), `w`, `x`, `y`. Takes 20–60 s. |
| `replace_design` | `bg`, `layers[]`: the whole side, bottom to top. Text and shape layers use the same fields as `add_text`/`add_shape` plus `type`. Use `{type:"image", id}` to keep a picture that is already on the side. |

### Changing the design

| Tool | Arguments |
|---|---|
| `update_layer` | `id` plus any fields to change. New `text` keeps the aligned edge in place and shrinks to fit, unless `size` is given. |
| `remove_layer` | `id` |
| `arrange_layer` | `id`, `to` (`to_front`, `forward`, `backward`, `to_back`) |
| `set_background` | `color`, or `null` for unprinted paper |
| `clear_side` | `side?` |
| `set_side` | `side`: shows that side in the studio |
| `set_options` | `selection` (option id → choice id, from `get_product`), `qty`. Returns the new price. Choose two sides here before designing a back. |
| `undo`, `redo` | — |
| `request_review` | `note`: shown to the customer with **Check and order** |

### Errors

Errors come back as tool results with `isError: true` and a plain-language message that tells the agent what to do next. For example: "No layer "x1" on the back. Call get_design for the layer ids." See [Troubleshooting](#10-troubleshooting).

## 8. Design rules the agent follows

These are built into `get_design_guide` and the **uprint-design** skill:

- **Safe margin:** nothing important closer than `safeMm` (usually 4–5 mm) to the cut.
- **Bleed:** backgrounds and colour bands may run to the edge; uPrint adds 3 mm of bleed automatically.
- **Minimum text:** about 2.5 mm letter height, roughly 7 pt.
- **Minimum line:** 0.25 mm.
- **Pictures:** 150 dpi or more at their printed size. Use SVG for logos.
- **Colours:** solid, saturated colours print best. Avoid very pale tints and neon RGB colours. The palettes are print-safe.
- **Folds:** keep text 4 mm away from fold lines.
- **Type and colour:** at most two fonts and two or three colours, with one clear focal point.
- **Arabic:** laid out right to left automatically. Phone numbers and emails inside Arabic lines stay left to right.

## 9. For the uPrint team

### Where it runs

| Part | Where |
|---|---|
| MCP connector | `POST /api/mcp` in the uPrint web app (`src/app/api/mcp/route.ts`), using the Streamable HTTP transport with JSON responses |
| Tools | `src/lib/server/agentTools.ts` |
| Pairing sessions and command queue | `src/lib/server/agentSessions.ts`, stored in `data/uprint.db` (tables `agent_sessions` and `agent_commands`) |
| Pictures the agent sends | `data/agent/<session>/`, served to the studio only, with its session key |
| Studio side | `src/components/studio/AgentLink.tsx` (dialog, long poll) and the `agentRun` bridge in `Studio.tsx` |
| Input checks and print checks | `src/lib/agentLayers.ts` |

### Configuration

| Setting | Where | Default |
|---|---|---|
| `UPRINT_URL` | The agent's environment (local server and plugin) | `http://localhost:3000` |
| `ANTHROPIC_API_KEY` | uPrint server `.env.local` | Not set: `generate_artwork` returns demo artwork |

### Limits

| Limit | Value |
|---|---|
| Pairing code lifetime | 30 minutes, works once |
| Pairing attempts | 10 per caller per 10 minutes |
| Studio counted as open | Polled within the last 12 s |
| Waiting time for one change | 25 s |
| Changes waiting at once | 20 per session |
| Picture size | 8 MB; 60 pictures per session |
| Unused session removed after | 12 hours |

### Going public

When the site gets its public `https` address:

1. Claude.ai and ChatGPT users can add `https://<site>/api/mcp` directly.
2. Plugin and local-server users set `UPRINT_URL=https://<site>`. You can also change the default in `.mcp.json` and `server/uprint-mcp.mjs`.
3. Pairing attempts are limited per IP address, read from `X-Forwarded-For`. Make sure the proxy in front of the site sets that header.

## 10. Troubleshooting

| Message or symptom | What to do |
|---|---|
| **"That pairing code is wrong or has expired"** | Codes work once and expire after 30 minutes. Click **New code** in the studio and give the agent the new one. |
| **"Not connected to a studio"** | The agent has not connected yet, or you disconnected it. Give it a fresh code. If your client drops the MCP session, the agent should pass the `session` token from `connect`. |
| **"The customer's studio page is not open"** | Bring the studio tab back to the front and keep it open. A tab left in the background for a long time is slowed down by the browser. |
| **"The studio did not answer in time"** | The studio was busy, for example loading fonts or a template. Ask the agent to call `get_design` and continue. |
| **"Too many pairing attempts"** | Wait 10 minutes. |
| **"Could not reach uPrint at …"** (local server) | Check that the site is running and that `UPRINT_URL` is right. |
| The agent's tools don't appear | Restart the agent after adding the connector. In Claude Code, run `/mcp` to see its status. |
| Claude.ai or ChatGPT can't connect to `localhost` | They run in the cloud and need a public `https` address. Use Claude Code, Claude Desktop, Cursor or VS Code locally. |
| Artwork looks abstract or random | `ANTHROPIC_API_KEY` is not set on the server, so demo artwork is used. |

## 11. FAQ

**Can the agent spend my money?**
No. The agent cannot reach the cart, checkout, orders or payments. Only you can order, from the studio.

**Does the agent see my other designs, orders or account?**
No. A session reaches one product in one open studio tab.

**Which AI is best?**
Any agent that handles images works well, because it checks the preview after each change. Claude Code with the plugin knows the print rules best, since it also loads the **uprint-design** skill.

**Can I edit while the agent works?**
Yes. Your edits and the agent's share one Undo history. The agent re-reads the design before changing anything you may have touched.

**Can the agent use my logo?**
Yes. Attach it to the chat and ask the agent to place it. SVG stays sharpest. A logo saved in the studio's **Your logo** box is also used by the templates.

**Does it work in Arabic?**
Yes. Talk to the agent in Arabic or English. The studio and dialog are bilingual, and Arabic text, fonts and calligraphy are fully supported.
