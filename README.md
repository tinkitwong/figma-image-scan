# ImageScan — Figma Plugin

Generate AI images with DALL·E 3 and scan your entire Figma workspace for duplicate image usage.

---

## Features

| Feature | Description |
|---|---|
| **AI Image Generation** | Generate images via DALL·E 3 (OpenAI) directly inside Figma |
| **Place on Canvas** | Drop the generated image directly onto the current page |
| **Workspace Scan** | Scan every page in the document for image fills |
| **Duplicate Detection** | Groups identical images by hash — highlights which ones appear more than once |
| **Jump to Layer** | Click any usage to navigate to that exact node (auto-switches pages) |

---

## Installation (Local / Development)

1. In Figma desktop, open **Plugins → Development → Import plugin from manifest…**
2. Select the `manifest.json` file from this folder.
3. Run the plugin via **Plugins → Development → ImageScan**.

> The plugin runs entirely locally. Your OpenAI API key is **never sent to any server other than OpenAI**.

---

## Files

```
figma-image-plugin/
├── manifest.json   — Figma plugin descriptor
├── code.js         — Plugin sandbox logic (runs in Figma)
├── ui.html         — Plugin UI (runs in browser iframe)
└── README.md       — This file
```

---

## Usage

### Generate Tab
1. Paste your OpenAI API key (`sk-...`) in the API KEY field.
2. Write a prompt and choose size / quality / style.
3. Click **Generate Image** — preview appears in the panel.
4. Click **Place onto Canvas** to add it to your current Figma page.
5. The plugin auto-scans after placing so duplicates are tracked immediately.

### Scan Tab
1. Click **Scan All Pages** to traverse the entire document.
2. Every image fill is indexed by its unique hash.
3. **DUPLICATE** badge = same image used in 2+ layers.
4. Expand any group to see all usages with page and layer name.
5. Click **→ Go** to jump directly to that layer (even on another page).

---

## Requirements

- Figma Desktop App (plugins cannot run in the browser)
- An OpenAI API key with DALL·E 3 access (for the Generate tab)
- Internet access (for image generation only; scanning is fully offline)

---

## How Duplicate Detection Works

Figma stores images as deduplicated blobs referenced by a SHA-256-like `imageHash`. This plugin reads the `imageHash` of every `IMAGE` fill across all layers and all pages, groups them, and flags any hash appearing more than once. This means:

- Two `RECTANGLE` nodes with the exact same imported photo → **DUPLICATE**
- Same image scaled differently or with different opacity → still **DUPLICATE** (same hash)
- Two visually similar but separately imported images → **not** flagged (different hash)
