# Chess ChatGPT App

A Chess application for ChatGPT built with hexagonal architecture and Domain-Driven Design (DDD).

## Architecture

```
src/
├── domain/              # Core business logic (no external dependencies)
│   ├── value-objects/   # Immutable value objects (Position, Color, PieceType)
│   ├── entities/        # Aggregates and entities (Piece, Board, Game)
│   ├── services/        # Domain services (MoveValidator, CheckDetector)
│   └── events/          # Domain events (MoveMade, GameEnded)
├── application/         # Use cases and orchestration
│   ├── ports/           # Interfaces (inbound/outbound)
│   └── use-cases/       # Application services
└── infrastructure/      # External adapters
    ├── mcp/             # MCP server implementation
    └── ui/              # ChatGPT widget components
```

## Features

- **Know**: Current game state, legal moves, position evaluation
- **Do**: Start games, make moves, resign, offer draws
- **Show**: Interactive chess board visualization

## Development

```bash
# Install dependencies
npm install

# Run tests (TDD)
npm test

# Type check
npm run typecheck

# Build
npm run build

# Start MCP server
npm start
```

## MCP Tools

| Tool | Description |
|------|-------------|
| `start_game` | Start a new chess game |
| `make_move` | Make a move (e.g., "e2e4" or "Nf3") |
| `get_legal_moves` | Get all legal moves for current position |
| `get_game_state` | Get current board state and game info |
| `resign` | Resign the current game |

## License

AGPL-3.0
