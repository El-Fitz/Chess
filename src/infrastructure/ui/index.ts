import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Load the chess widget HTML for embedding in MCP responses.
 * In production, this could be loaded from a CDN URL instead.
 */
export function getChessWidgetHtml(): string {
  try {
    return readFileSync(join(__dirname, 'chess-widget.html'), 'utf-8');
  } catch {
    // Fallback to inline minimal widget if file not found
    return getMinimalWidget();
  }
}

function getMinimalWidget(): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Chess</title>
  <style>
    body { font-family: system-ui; padding: 16px; }
    .board { font-family: monospace; font-size: 20px; white-space: pre; }
    .status { padding: 8px; background: #f0f0f0; border-radius: 4px; margin-bottom: 8px; }
  </style>
</head>
<body>
  <div class="status" id="status"></div>
  <pre class="board" id="board"></pre>
  <script>
    const d = window.openai?.toolOutput ?? {};
    document.getElementById('status').textContent =
      (d.turn === 'white' ? 'White' : 'Black') + ' to move';
    document.getElementById('board').textContent = d.board ?? 'No board data';
  </script>
</body>
</html>`;
}
