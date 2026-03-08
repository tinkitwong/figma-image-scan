// code.ts — ImageScan: Find duplicate images across all pages in a Figma file

figma.showUI(__html__, { width: 420, height: 580, title: "ImageScan" });

// ─── Types ────────────────────────────────────────────────────────────────────

interface ImageUsage {
  nodeId: string;
  nodeName: string;
  pageId: string;
  pageName: string;
}

interface ImageGroup {
  hash: string;
  count: number;
  isDuplicate: boolean;
  thumbnail: string | null;
  usages: ImageUsage[];
}

type PluginMessage =
  | { type: "SCAN" }
  | { type: "FOCUS_NODE"; nodeId: string; pageId: string }
  | { type: "CLOSE" };

type UIMessage =
  | { type: "SCAN_START" }
  | { type: "SCAN_RESULT"; results: ImageGroup[]; totalNodes: number }
  | { type: "ERROR"; message: string };

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function uint8ToBase64(arr: Uint8Array): Promise<string> {
  let binary = "";
  const chunkSize = 8192;
  for (let i = 0; i < arr.length; i += chunkSize) {
    const chunk = arr.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...Array.from(chunk));
  }
  return btoa(binary);
}

function hasImageFill(node: SceneNode): boolean {
  if (!("fills" in node)) return false;
  const fills = node.fills as readonly Paint[];
  return Array.isArray(fills) && fills.some((f) => f.type === "IMAGE");
}

// ─── Core: Scan all pages in the file ────────────────────────────────────────

async function scanAllImages(): Promise<{
  results: ImageGroup[];
  totalNodes: number;
}> {
  const hashMap: Record<string, ImageUsage[]> = {};
  let totalNodes = 0;

  for (const page of figma.root.children) {
    const nodes = page.findAll(hasImageFill);
    totalNodes += nodes.length;

    for (const node of nodes) {
      const fills = (node as SceneNode & { fills: readonly Paint[] }).fills;
      const imageFills = fills.filter(
        (f): f is ImagePaint => f.type === "IMAGE",
      );

      for (const fill of imageFills) {
        const hash = fill.imageHash;
        if (!hash) continue;

        if (!hashMap[hash]) hashMap[hash] = [];
        hashMap[hash].push({
          nodeId: node.id,
          nodeName: node.name,
          pageId: page.id,
          pageName: page.name,
        });
      }
    }
  }

  // Build groups with thumbnails
  const results: ImageGroup[] = [];

  for (const [hash, usages] of Object.entries(hashMap)) {
    let thumbnail: string | null = null;
    try {
      const image = figma.getImageByHash(hash);
      if (image) {
        const bytes = await image.getBytesAsync();
        thumbnail = "data:image/png;base64," + (await uint8ToBase64(bytes));
      }
    } catch (_) {
      // Non-fatal — thumbnail just won't show
    }

    results.push({
      hash,
      count: usages.length,
      isDuplicate: usages.length > 1,
      thumbnail,
      usages,
    });
  }

  // Duplicates first, then by usage count descending
  results.sort((a, b) => {
    if (a.isDuplicate !== b.isDuplicate) return a.isDuplicate ? -1 : 1;
    return b.count - a.count;
  });

  return { results, totalNodes };
}

// ─── Core: Navigate to a node (switches page if needed) ──────────────────────

async function focusNode(nodeId: string, pageId: string): Promise<void> {
  const page = figma.root.children.find((p) => p.id === pageId);
  if (!page) return;

  if (figma.currentPage.id !== pageId) {
    await figma.setCurrentPageAsync(page);
  }

  const node = page.findOne((n) => n.id === nodeId);
  if (!node) return;

  figma.currentPage.selection = [node];
  figma.viewport.scrollAndZoomIntoView([node]);
}

// ─── Message router ───────────────────────────────────────────────────────────

figma.ui.onmessage = async (msg: PluginMessage) => {
  const send = (message: UIMessage) => figma.ui.postMessage(message);

  switch (msg.type) {
    case "SCAN": {
      send({ type: "SCAN_START" });
      try {
        const { results, totalNodes } = await scanAllImages();
        send({ type: "SCAN_RESULT", results, totalNodes });
      } catch (e) {
        send({ type: "ERROR", message: String(e) });
      }
      break;
    }

    case "FOCUS_NODE": {
      await focusNode(msg.nodeId, msg.pageId);
      break;
    }

    case "CLOSE": {
      figma.closePlugin();
      break;
    }
  }
};
