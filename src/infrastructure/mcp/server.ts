import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { ChessEngine, GameState } from '../chess/index.js';

// In-memory game storage (stateless per session)
const games = new Map<string, ChessEngine>();

function getOrCreateGame(gameId: string): ChessEngine {
  let engine = games.get(gameId);
  if (engine === undefined) {
    engine = new ChessEngine();
    games.set(gameId, engine);
  }
  return engine;
}

export function createChessServer(): Server {
  const server = new Server(
    {
      name: 'chess-chatgpt-app',
      version: '0.1.0',
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
    }
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: 'start_game',
        description: 'Start a new chess game. Returns the initial board state.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            fen: {
              type: 'string',
              description: 'Optional FEN string to start from a specific position',
            },
            gameId: {
              type: 'string',
              description: 'Optional game ID for tracking multiple games',
            },
          },
        },
      },
      {
        name: 'make_move',
        description: 'Make a chess move using standard algebraic notation (e4, Nf3) or UCI (e2e4).',
        inputSchema: {
          type: 'object' as const,
          properties: {
            move: {
              type: 'string',
              description: 'The move in SAN (e4, Nf3, O-O) or UCI (e2e4) notation',
            },
            gameId: {
              type: 'string',
              description: 'Game ID (defaults to "default")',
            },
          },
          required: ['move'],
        },
      },
      {
        name: 'get_legal_moves',
        description: 'Get all legal moves in the current position, optionally from a specific square.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            square: {
              type: 'string',
              description: 'Optional square (e.g., "e2") to get moves from',
            },
            gameId: {
              type: 'string',
              description: 'Game ID (defaults to "default")',
            },
          },
        },
      },
      {
        name: 'get_game_state',
        description: 'Get the current game state including board, turn, and status.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            gameId: {
              type: 'string',
              description: 'Game ID (defaults to "default")',
            },
          },
        },
      },
      {
        name: 'undo_move',
        description: 'Undo the last move.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            gameId: {
              type: 'string',
              description: 'Game ID (defaults to "default")',
            },
          },
        },
      },
      {
        name: 'show_board',
        description: 'Display the current chess board visually.',
        inputSchema: {
          type: 'object' as const,
          properties: {
            gameId: {
              type: 'string',
              description: 'Game ID (defaults to "default")',
            },
          },
        },
      },
    ],
  }));

  // List resources (UI widgets)
  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: [
      {
        uri: 'ui://widget/chess-board.html',
        name: 'Chess Board Widget',
        mimeType: 'text/html+skybridge',
        description: 'Interactive chess board visualization',
      },
    ],
  }));

  // Read resource content
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params;

    if (uri === 'ui://widget/chess-board.html') {
      return {
        contents: [
          {
            uri,
            mimeType: 'text/html+skybridge',
            text: getChessBoardWidget(),
          },
        ],
      };
    }

    throw new Error(`Unknown resource: ${uri}`);
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const gameId = (args?.['gameId'] as string | undefined) ?? 'default';

    switch (name) {
      case 'start_game': {
        const fen = args?.['fen'] as string | undefined;
        const engine = new ChessEngine(fen);
        games.set(gameId, engine);
        const state = engine.getState();

        return {
          content: [
            {
              type: 'text',
              text: `New game started. ${state.turn === 'white' ? 'White' : 'Black'} to move.`,
            },
          ],
          structuredContent: {
            fen: state.fen,
            turn: state.turn,
            status: state.status,
            board: engine.unicodeBoard(),
          },
          _meta: {
            'openai/outputTemplate': 'ui://widget/chess-board.html',
          },
        };
      }

      case 'make_move': {
        const move = args?.['move'] as string | undefined;
        if (move === undefined) {
          return {
            content: [{ type: 'text', text: 'Error: No move provided' }],
            isError: true,
          };
        }

        const engine = getOrCreateGame(gameId);
        const result = engine.move(move);

        if (!result.success) {
          return {
            content: [{ type: 'text', text: `Invalid move: ${result.error}` }],
            isError: true,
          };
        }

        let statusText = `Move: ${result.san}. ${result.turn === 'white' ? 'White' : 'Black'} to move.`;
        if (result.isCheckmate) {
          statusText = `${result.san}# Checkmate! ${result.turn === 'white' ? 'Black' : 'White'} wins!`;
        } else if (result.isCheck) {
          statusText = `${result.san}+ Check!`;
        } else if (result.isStalemate) {
          statusText = `${result.san} Stalemate. Game is a draw.`;
        } else if (result.isDraw) {
          statusText = `${result.san} Game is a draw.`;
        }

        return {
          content: [{ type: 'text', text: statusText }],
          structuredContent: {
            move: result.san,
            fen: result.fen,
            turn: result.turn,
            status: result.status,
            isCheck: result.isCheck,
            isCheckmate: result.isCheckmate,
            isStalemate: result.isStalemate,
            captured: result.captured,
            board: engine.unicodeBoard(),
          },
          _meta: {
            'openai/outputTemplate': 'ui://widget/chess-board.html',
          },
        };
      }

      case 'get_legal_moves': {
        const square = args?.['square'] as string | undefined;
        const engine = getOrCreateGame(gameId);
        const moves = engine.getLegalMoves(square);

        return {
          content: [
            {
              type: 'text',
              text: square !== undefined
                ? `Legal moves from ${square}: ${moves.map(m => m.san).join(', ') || 'none'}`
                : `${moves.length} legal moves available`,
            },
          ],
          structuredContent: {
            moves: moves.map(m => ({
              san: m.san,
              from: m.from,
              to: m.to,
              isCapture: m.isCapture,
              isPromotion: m.isPromotion,
            })),
            count: moves.length,
          },
        };
      }

      case 'get_game_state': {
        const engine = getOrCreateGame(gameId);
        const state = engine.getState();

        return {
          content: [
            {
              type: 'text',
              text: `${state.turn === 'white' ? 'White' : 'Black'} to move. ${state.moveCount} moves played. Status: ${state.status}`,
            },
          ],
          structuredContent: {
            ...state,
            board: engine.unicodeBoard(),
          },
          _meta: {
            'openai/outputTemplate': 'ui://widget/chess-board.html',
          },
        };
      }

      case 'undo_move': {
        const engine = getOrCreateGame(gameId);
        const result = engine.undo();

        if (!result.success) {
          return {
            content: [{ type: 'text', text: result.error ?? 'Cannot undo' }],
            isError: true,
          };
        }

        return {
          content: [
            {
              type: 'text',
              text: `Move undone: ${result.san}. ${result.turn === 'white' ? 'White' : 'Black'} to move.`,
            },
          ],
          structuredContent: {
            undoneMove: result.san,
            fen: result.fen,
            turn: result.turn,
            status: result.status,
            board: engine.unicodeBoard(),
          },
          _meta: {
            'openai/outputTemplate': 'ui://widget/chess-board.html',
          },
        };
      }

      case 'show_board': {
        const engine = getOrCreateGame(gameId);
        const state = engine.getState();

        return {
          content: [
            {
              type: 'text',
              text: `Current position:\n${engine.unicodeBoard()}`,
            },
          ],
          structuredContent: {
            fen: state.fen,
            turn: state.turn,
            board: engine.unicodeBoard(),
          },
          _meta: {
            'openai/outputTemplate': 'ui://widget/chess-board.html',
          },
        };
      }

      default:
        return {
          content: [{ type: 'text', text: `Unknown tool: ${name}` }],
          isError: true,
        };
    }
  });

  return server;
}

function getChessBoardWidget(): string {
  // Inline HTML widget for the chess board
  // This will be expanded in the UI task
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Chess Board</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      display: flex;
      justify-content: center;
      padding: 16px;
      background: var(--background, #fff);
      color: var(--foreground, #000);
    }
    .container { max-width: 400px; width: 100%; }
    .board {
      font-family: monospace;
      font-size: 18px;
      line-height: 1.4;
      white-space: pre;
      background: #f5f5f5;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 12px;
    }
    .status {
      text-align: center;
      padding: 8px;
      background: #e8f4e8;
      border-radius: 4px;
      font-weight: 500;
    }
    .check { background: #fff3e0; }
    .checkmate { background: #ffebee; }
    .draw { background: #e3f2fd; }
  </style>
</head>
<body>
  <div class="container">
    <pre class="board" id="board"></pre>
    <div class="status" id="status"></div>
  </div>
  <script>
    const data = window.openai?.toolOutput ?? {};
    const board = data.board ?? '  a b c d e f g h\\n8 ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜\\n7 ♟ ♟ ♟ ♟ ♟ ♟ ♟ ♟\\n6 · · · · · · · ·\\n5 · · · · · · · ·\\n4 · · · · · · · ·\\n3 · · · · · · · ·\\n2 ♙ ♙ ♙ ♙ ♙ ♙ ♙ ♙\\n1 ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖';

    document.getElementById('board').textContent = board;

    const statusEl = document.getElementById('status');
    if (data.isCheckmate) {
      statusEl.textContent = 'Checkmate! ' + (data.turn === 'white' ? 'Black' : 'White') + ' wins!';
      statusEl.classList.add('checkmate');
    } else if (data.isCheck) {
      statusEl.textContent = 'Check! ' + (data.turn === 'white' ? 'White' : 'Black') + ' to move.';
      statusEl.classList.add('check');
    } else if (data.isStalemate || data.status?.includes('draw')) {
      statusEl.textContent = 'Game drawn';
      statusEl.classList.add('draw');
    } else {
      statusEl.textContent = (data.turn === 'white' ? 'White' : 'Black') + ' to move';
    }
  </script>
</body>
</html>
  `.trim();
}

// Main entry point
export async function main(): Promise<void> {
  const server = createChessServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
