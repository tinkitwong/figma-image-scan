# ImageScan — Figma Plugin

> Find duplicate images across all pages in a Figma file — instantly.

ImageScan scans every layer in your Figma file, groups images by their unique hash, and surfaces any image used in more than one place. Jump directly to any usage with one click, even if it's on a different page.

---

## Features

|                         |                                                                         |
| ----------------------- | ----------------------------------------------------------------------- |
| **Duplicate Detection** | Flags every image used in 2+ layers across all pages                    |
| **Thumbnail Preview**   | See the actual image next to each result                                |
| **Jump to Layer**       | Click any usage to navigate directly to that node — auto-switches pages |
| **Stats at a Glance**   | Total images, duplicate groups, unique images, and pages scanned        |
| **Filter Results**      | Toggle between All / Duplicates / Unique                                |
| **Fully Offline**       | No API keys, no network requests — runs entirely inside Figma           |

---

## Installation

### From Figma Community _(coming soon)_

Search for **ImageScan** in the Figma Community and click **Install**.

### Local / Development

1. Clone this repo
   ```bash
   git clone https://github.com/YOUR_USERNAME/figma-image-scan.git
   cd figma-image-scan
   npm install
   ```
2. In Figma Desktop: **Plugins → Development → Import plugin from manifest…**
3. Select `manifest.json` from the cloned folder
4. Run via **Plugins → Development → ImageScan**

---

## Usage

1. Open any Figma file
2. Run the plugin
3. Click **Scan File**
4. Results are grouped by image — duplicates appear at the top with a ⚠ badge
5. Expand any group to see all usages (layer name + page)
6. Click **→ Go** on any usage to jump directly to that layer

---

## Development

### Prerequisites

- Node.js 16+
- Figma Desktop App

### Setup

```bash
npm install
```

### Build

```bash
npx tsc
# or watch mode
npm run watch
```

### Project structure

```
├── code.ts          — Plugin logic (Figma sandbox)
├── code.js          — Compiled output — do not edit directly
├── ui.html          — Plugin UI (iframe)
├── manifest.json    — Figma plugin config
├── tsconfig.json    — TypeScript config
└── package.json
```

> Edit `code.ts`, not `code.js`. Run `npx tsc` to recompile. Figma reads `code.js` at runtime.

---

## How Duplicate Detection Works

Figma stores every imported image as a deduplicated blob identified by a unique `imageHash`. ImageScan reads the `imageHash` from every `IMAGE` fill across all layers and all pages, then groups nodes that share the same hash.

```
Same photo imported twice          → DUPLICATE  (identical hash)
Same image, different scale/opacity → DUPLICATE  (hash is content-based, not style)
Similar-looking but re-imported    → NOT flagged (different hash)
```

---

## Roadmap

- [ ] Cross-file scanning via Figma REST API
- [ ] Export duplicate report as CSV
- [ ] Bulk select all instances of a duplicate
- [ ] Replace all instances of a duplicate with a single source

---

## Contributing

PRs and issues welcome. Please open an issue first for any significant changes.

---

## License

MIT
