# Chess ChatGPT App

A Chess application for ChatGPT built with the OpenAI Apps SDK (MCP).

Play chess directly in ChatGPT conversations with an interactive visual board.

## Features

- **Play Chess**: Start games, make moves using algebraic notation
- **Visual Board**: Interactive chess board widget with pieces
- **Full Rules**: Castling, en passant, promotion, check/checkmate detection
- **Zero Backend Cost**: Runs on Cloudflare Workers free tier

## Quick Start

```bash
# Install dependencies
npm install

# Run tests
npm test

# Local development (MCP server)
npm run dev

# Local development (Cloudflare Worker)
npm run dev:worker
```

## Deployment to Cloudflare Workers

```bash
# Build the worker
npm run build:worker

# Deploy to Cloudflare (requires wrangler login)
npm run deploy
```

Free tier includes 100,000 requests/day - plenty for a chess app.

## Architecture

```
src/
├── domain/              # Chess rules (DDD)
├── application/         # Use cases
├── infrastructure/
│   ├── chess/           # chess.js adapter
│   ├── mcp/             # MCP server (stdio)
│   └── ui/              # Widget HTML
├── worker.ts            # Cloudflare Worker entry
└── index.ts             # MCP stdio entry
```

## MCP Tools

| Tool | Description |
|------|-------------|
| `start_game` | Start a new chess game, optionally from FEN |
| `make_move` | Make a move (e4, Nf3, O-O, e2e4) |
| `get_legal_moves` | Get all legal moves |
| `show_board` | Display the current position |
| `undo_move` | Take back the last move |

## Widget

The chess board widget renders FEN positions visually:
- Standard chess colors
- Unicode pieces
- Check highlighting
- Move history
- Dark mode support

## Development

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test

# Type checking
npm run typecheck

# Build TypeScript
npm run build
```

## Technology

- **chess.js** - Battle-tested chess logic
- **MCP SDK** - ChatGPT Apps integration
- **Cloudflare Workers** - Serverless deployment
- **TypeScript** - Type safety
- **Vitest** - Testing

## License

AGPL-3.0
