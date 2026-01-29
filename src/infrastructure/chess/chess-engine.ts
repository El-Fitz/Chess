import { Chess, Move as ChessJsMove, Square } from 'chess.js';

export interface MoveResult {
  success: boolean;
  error?: string;
  fen?: string;
  move?: string;
  san?: string;
  turn?: 'white' | 'black';
  status?: GameStatus;
  isCheck?: boolean;
  isCheckmate?: boolean;
  isStalemate?: boolean;
  isDraw?: boolean;
  captured?: string;
}

export interface GameState {
  fen: string;
  turn: 'white' | 'black';
  status: GameStatus;
  moveCount: number;
  lastMove?: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  history: string[];
}

export type GameStatus =
  | 'in-progress'
  | 'checkmate'
  | 'stalemate'
  | 'draw-insufficient'
  | 'draw-threefold'
  | 'draw-fifty-move'
  | 'white-wins'
  | 'black-wins';

export interface LegalMove {
  from: string;
  to: string;
  san: string;
  lan: string;
  promotion?: string;
  isCapture: boolean;
  isCastling: boolean;
  isPromotion: boolean;
  piece: string;
}

/**
 * Chess engine adapter wrapping chess.js
 * Provides a clean interface for the MCP server
 */
export class ChessEngine {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = fen !== undefined ? new Chess(fen) : new Chess();
  }

  /**
   * Start a new game, optionally from a FEN position
   */
  newGame(fen?: string): GameState {
    this.chess = fen !== undefined ? new Chess(fen) : new Chess();
    return this.getState();
  }

  /**
   * Make a move using SAN (e4, Nf3) or UCI (e2e4) notation
   */
  move(moveStr: string): MoveResult {
    try {
      // chess.js accepts both SAN and object notation
      let move: ChessJsMove | null = null;

      // Try SAN first
      try {
        move = this.chess.move(moveStr);
      } catch {
        // Try UCI format (e2e4, e7e8q)
        if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(moveStr)) {
          const from = moveStr.slice(0, 2) as Square;
          const to = moveStr.slice(2, 4) as Square;
          const promotion = moveStr.length === 5 ? moveStr[4]?.toLowerCase() as 'q' | 'r' | 'b' | 'n' : undefined;
          move = this.chess.move({ from, to, promotion });
        }
      }

      if (move === null) {
        return { success: false, error: `Invalid move: ${moveStr}` };
      }

      return {
        success: true,
        fen: this.chess.fen(),
        move: move.lan,
        san: move.san,
        turn: this.chess.turn() === 'w' ? 'white' : 'black',
        status: this.getStatus(),
        isCheck: this.chess.isCheck(),
        isCheckmate: this.chess.isCheckmate(),
        isStalemate: this.chess.isStalemate(),
        isDraw: this.chess.isDraw(),
        captured: move.captured,
      };
    } catch (error) {
      return {
        success: false,
        error: `Invalid move: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  /**
   * Get all legal moves, optionally from a specific square
   */
  getLegalMoves(fromSquare?: string): LegalMove[] {
    const moves = fromSquare !== undefined
      ? this.chess.moves({ square: fromSquare as Square, verbose: true })
      : this.chess.moves({ verbose: true });

    return moves.map(m => ({
      from: m.from,
      to: m.to,
      san: m.san,
      lan: m.lan,
      promotion: m.promotion,
      isCapture: m.captured !== undefined,
      isCastling: m.san === 'O-O' || m.san === 'O-O-O',
      isPromotion: m.promotion !== undefined,
      piece: m.piece,
    }));
  }

  /**
   * Get current game state
   */
  getState(): GameState {
    const history = this.chess.history();
    return {
      fen: this.chess.fen(),
      turn: this.chess.turn() === 'w' ? 'white' : 'black',
      status: this.getStatus(),
      moveCount: history.length,
      lastMove: history.length > 0 ? history[history.length - 1] : undefined,
      isCheck: this.chess.isCheck(),
      isCheckmate: this.chess.isCheckmate(),
      isStalemate: this.chess.isStalemate(),
      isDraw: this.chess.isDraw(),
      history,
    };
  }

  /**
   * Get the board as ASCII art
   */
  ascii(): string {
    return this.chess.ascii();
  }

  /**
   * Get the board as a 2D array with Unicode pieces
   */
  getBoard(): (string | null)[][] {
    const board = this.chess.board();
    const unicodeMap: Record<string, string> = {
      'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
      'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟',
    };

    return board.map(row =>
      row.map(sq => {
        if (sq === null) return null;
        const key = sq.color === 'w' ? sq.type.toUpperCase() : sq.type.toLowerCase();
        return unicodeMap[key] ?? null;
      })
    );
  }

  /**
   * Get board as Unicode string display
   */
  unicodeBoard(): string {
    const board = this.getBoard();
    const files = '  a b c d e f g h';
    const lines = [files];

    board.forEach((row, i) => {
      const rank = 8 - i;
      const squares = row.map((piece, j) => {
        if (piece !== null) return piece;
        const isLight = (i + j) % 2 === 0;
        return isLight ? '·' : ' ';
      });
      lines.push(`${rank} ${squares.join(' ')}`);
    });

    return lines.join('\n');
  }

  /**
   * Undo the last move
   */
  undo(): MoveResult {
    const move = this.chess.undo();
    if (move === null) {
      return { success: false, error: 'No move to undo' };
    }
    return {
      success: true,
      fen: this.chess.fen(),
      move: move.lan,
      san: move.san,
      turn: this.chess.turn() === 'w' ? 'white' : 'black',
      status: this.getStatus(),
    };
  }

  /**
   * Load a position from FEN
   */
  loadFen(fen: string): boolean {
    try {
      this.chess.load(fen);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get the current FEN
   */
  fen(): string {
    return this.chess.fen();
  }

  /**
   * Get PGN of the game
   */
  pgn(): string {
    return this.chess.pgn();
  }

  /**
   * Check if game is over
   */
  isGameOver(): boolean {
    return this.chess.isGameOver();
  }

  private getStatus(): GameStatus {
    if (this.chess.isCheckmate()) {
      return this.chess.turn() === 'w' ? 'black-wins' : 'white-wins';
    }
    if (this.chess.isStalemate()) {
      return 'stalemate';
    }
    if (this.chess.isInsufficientMaterial()) {
      return 'draw-insufficient';
    }
    if (this.chess.isThreefoldRepetition()) {
      return 'draw-threefold';
    }
    if (this.chess.isDraw()) {
      return 'draw-fifty-move';
    }
    return 'in-progress';
  }
}
