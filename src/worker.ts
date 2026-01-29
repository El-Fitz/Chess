/**
 * Cloudflare Worker entry point for Chess ChatGPT App
 *
 * Handles MCP protocol over HTTP for ChatGPT integration.
 * Game state is stateless - passed via FEN in each request.
 */

import { Chess } from 'chess.js';

interface Env {
  // No environment variables needed for basic functionality
}

interface MCPRequest {
  jsonrpc: '2.0';
  id: string | number;
  method: string;
  params?: Record<string, unknown>;
}

interface MCPResponse {
  jsonrpc: '2.0';
  id: string | number;
  result?: unknown;
  error?: { code: number; message: string };
}

// Tool definitions
const TOOLS = [
  {
    name: 'start_game',
    description: 'Start a new chess game. Returns the initial board state.',
    inputSchema: {
      type: 'object',
      properties: {
        fen: {
          type: 'string',
          description: 'Optional FEN string to start from a specific position',
        },
      },
    },
  },
  {
    name: 'make_move',
    description: 'Make a chess move using standard algebraic notation (e4, Nf3) or UCI (e2e4).',
    inputSchema: {
      type: 'object',
      properties: {
        fen: {
          type: 'string',
          description: 'Current position in FEN notation',
        },
        move: {
          type: 'string',
          description: 'The move in SAN (e4, Nf3, O-O) or UCI (e2e4) notation',
        },
      },
      required: ['fen', 'move'],
    },
  },
  {
    name: 'get_legal_moves',
    description: 'Get all legal moves in the current position.',
    inputSchema: {
      type: 'object',
      properties: {
        fen: {
          type: 'string',
          description: 'Current position in FEN notation',
        },
        square: {
          type: 'string',
          description: 'Optional square (e.g., "e2") to get moves from',
        },
      },
      required: ['fen'],
    },
  },
  {
    name: 'show_board',
    description: 'Display the current chess board.',
    inputSchema: {
      type: 'object',
      properties: {
        fen: {
          type: 'string',
          description: 'Position in FEN notation',
        },
      },
      required: ['fen'],
    },
  },
];

function handleToolCall(name: string, args: Record<string, unknown>): unknown {
  const fen = (args.fen as string) ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const chess = new Chess(fen);

  switch (name) {
    case 'start_game': {
      const startFen = (args.fen as string) ?? undefined;
      const game = startFen ? new Chess(startFen) : new Chess();
      return {
        content: [{ type: 'text', text: `New game started. White to move.` }],
        structuredContent: {
          fen: game.fen(),
          turn: game.turn() === 'w' ? 'white' : 'black',
          status: 'in-progress',
        },
      };
    }

    case 'make_move': {
      const moveStr = args.move as string;
      if (!moveStr) {
        return { content: [{ type: 'text', text: 'Error: No move provided' }], isError: true };
      }

      try {
        const move = chess.move(moveStr);
        if (!move) {
          return { content: [{ type: 'text', text: `Invalid move: ${moveStr}` }], isError: true };
        }

        let statusText = `${move.san}. ${chess.turn() === 'w' ? 'White' : 'Black'} to move.`;
        if (chess.isCheckmate()) {
          statusText = `${move.san}# Checkmate! ${chess.turn() === 'w' ? 'Black' : 'White'} wins!`;
        } else if (chess.isCheck()) {
          statusText = `${move.san}+ Check!`;
        } else if (chess.isStalemate()) {
          statusText = `${move.san} Stalemate.`;
        } else if (chess.isDraw()) {
          statusText = `${move.san} Draw.`;
        }

        return {
          content: [{ type: 'text', text: statusText }],
          structuredContent: {
            fen: chess.fen(),
            move: move.san,
            turn: chess.turn() === 'w' ? 'white' : 'black',
            isCheck: chess.isCheck(),
            isCheckmate: chess.isCheckmate(),
            isStalemate: chess.isStalemate(),
            isDraw: chess.isDraw(),
            history: chess.history(),
          },
        };
      } catch (e) {
        return { content: [{ type: 'text', text: `Invalid move: ${moveStr}` }], isError: true };
      }
    }

    case 'get_legal_moves': {
      const square = args.square as string | undefined;
      const moves = square
        ? chess.moves({ square: square as any, verbose: true })
        : chess.moves({ verbose: true });

      return {
        content: [{ type: 'text', text: `${moves.length} legal moves` }],
        structuredContent: {
          moves: moves.map(m => ({ san: m.san, from: m.from, to: m.to })),
          count: moves.length,
        },
      };
    }

    case 'show_board': {
      return {
        content: [{ type: 'text', text: chess.ascii() }],
        structuredContent: {
          fen: chess.fen(),
          turn: chess.turn() === 'w' ? 'white' : 'black',
          ascii: chess.ascii(),
        },
      };
    }

    default:
      return { content: [{ type: 'text', text: `Unknown tool: ${name}` }], isError: true };
  }
}

function handleMCP(request: MCPRequest): MCPResponse {
  const { id, method, params } = request;

  switch (method) {
    case 'initialize':
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          serverInfo: { name: 'chess-chatgpt-app', version: '0.1.0' },
          capabilities: { tools: {} },
        },
      };

    case 'tools/list':
      return {
        jsonrpc: '2.0',
        id,
        result: { tools: TOOLS },
      };

    case 'tools/call':
      const { name, arguments: args } = params as { name: string; arguments: Record<string, unknown> };
      const result = handleToolCall(name, args ?? {});
      return {
        jsonrpc: '2.0',
        id,
        result,
      };

    default:
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      };
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === '/health') {
      return new Response('OK', { status: 200 });
    }

    // MCP endpoint
    if (url.pathname === '/mcp' && request.method === 'POST') {
      try {
        const body = await request.json() as MCPRequest;
        const response = handleMCP(body);
        return new Response(JSON.stringify(response), {
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        });
      } catch (e) {
        return new Response(JSON.stringify({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: 'Parse error' },
        }), { status: 400 });
      }
    }

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    // Serve widget HTML from root
    if (url.pathname === '/' || url.pathname === '/widget') {
      // In production, serve from static assets
      return new Response('Chess Widget - Deploy static assets', { status: 200 });
    }

    return new Response('Not Found', { status: 404 });
  },
};
