import {
  Game,
  GameStatus,
  Move,
  Position,
  Piece,
  Color,
  PieceType,
  CheckDetector,
  MoveGenerator,
} from '../../domain/index.js';

export interface MoveResult {
  success: boolean;
  error?: string;
  fen?: string;
  move?: string;
  turn?: 'white' | 'black';
  status?: string;
  isCheck?: boolean;
  isCheckmate?: boolean;
  isStalemate?: boolean;
}

export interface GameStateResult {
  success: boolean;
  error?: string;
  fen?: string;
  turn?: 'white' | 'black';
  status?: string;
  moveCount?: number;
  lastMove?: string;
  isCheck?: boolean;
  capturedPieces?: { white: string[]; black: string[] };
}

export interface LegalMovesResult {
  success: boolean;
  error?: string;
  moves?: string[];
}

export interface BoardDisplayResult {
  success: boolean;
  error?: string;
  ascii?: string;
  unicode?: string;
}

export class ChessService {
  private game: Game | null = null;
  private lastMove: Move | null = null;
  private readonly checkDetector = new CheckDetector();
  private readonly moveGenerator = new MoveGenerator();

  startGame(fen?: string): MoveResult {
    try {
      this.game = fen !== undefined ? Game.fromFen(fen) : Game.newGame();
      this.lastMove = null;

      return {
        success: true,
        fen: this.game.toFen(),
        turn: this.game.activeColor.isWhite() ? 'white' : 'black',
        status: this.getStatusString(),
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to start game: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  makeMove(moveNotation: string): MoveResult {
    if (this.game === null) {
      return { success: false, error: 'No active game. Start a game first.' };
    }

    try {
      const move = this.parseMove(moveNotation);
      if (move === null) {
        return { success: false, error: `Invalid move: ${moveNotation}` };
      }

      // Check if move is legal
      const legalMoves = this.checkDetector.getLegalMoves(this.game);
      const legalMove = legalMoves.find(m => m.equals(move));
      if (legalMove === undefined) {
        return { success: false, error: `Invalid move: ${moveNotation}` };
      }

      // Apply the move
      this.game = this.game.applyMove(legalMove);
      this.lastMove = legalMove;

      // Check for checkmate/stalemate
      const isCheckmate = this.checkDetector.isCheckmate(this.game);
      const isStalemate = this.checkDetector.isStalemate(this.game);
      const isCheck = this.checkDetector.isInCheck(this.game, this.game.activeColor);

      // Update game status
      if (isCheckmate) {
        const winner = this.game.activeColor.isWhite() ? GameStatus.BlackWins : GameStatus.WhiteWins;
        this.game = this.game.setStatus(winner);
      } else if (isStalemate) {
        this.game = this.game.setStatus(GameStatus.Stalemate);
      }

      return {
        success: true,
        fen: this.game.toFen(),
        move: legalMove.toAlgebraic(),
        turn: this.game.activeColor.isWhite() ? 'white' : 'black',
        status: this.getStatusString(),
        isCheck,
        isCheckmate,
        isStalemate,
      };
    } catch (error) {
      return {
        success: false,
        error: `Invalid move: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  getLegalMoves(fromSquare?: string): LegalMovesResult {
    if (this.game === null) {
      return { success: false, error: 'No active game.' };
    }

    try {
      let moves = this.checkDetector.getLegalMoves(this.game);

      if (fromSquare !== undefined) {
        const pos = Position.fromAlgebraic(fromSquare);
        moves = moves.filter(m => m.from.equals(pos));
      }

      return {
        success: true,
        moves: moves.map(m => m.toAlgebraic()),
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get legal moves: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  getGameState(): GameStateResult {
    if (this.game === null) {
      return { success: false, error: 'No active game.' };
    }

    return {
      success: true,
      fen: this.game.toFen(),
      turn: this.game.activeColor.isWhite() ? 'white' : 'black',
      status: this.getStatusString(),
      moveCount: this.game.moveCount,
      lastMove: this.lastMove?.toAlgebraic(),
      isCheck: this.checkDetector.isInCheck(this.game, this.game.activeColor),
    };
  }

  resign(): MoveResult {
    if (this.game === null) {
      return { success: false, error: 'No active game.' };
    }

    const winner = this.game.activeColor.isWhite() ? GameStatus.BlackWins : GameStatus.WhiteWins;
    this.game = this.game.setStatus(winner);

    return {
      success: true,
      status: this.getStatusString(),
    };
  }

  getBoardDisplay(format: 'ascii' | 'unicode' = 'ascii'): BoardDisplayResult {
    if (this.game === null) {
      return { success: false, error: 'No active game.' };
    }

    if (format === 'unicode') {
      return {
        success: true,
        unicode: this.boardToUnicode(),
      };
    }

    return {
      success: true,
      ascii: this.game.board.toAscii(),
    };
  }

  private parseMove(notation: string): Move | null {
    if (this.game === null) return null;

    const legalMoves = this.checkDetector.getLegalMoves(this.game);

    // Try castling notation
    if (notation === 'O-O' || notation === '0-0') {
      return legalMoves.find(m => m.toAlgebraic() === 'O-O') ?? null;
    }
    if (notation === 'O-O-O' || notation === '0-0-0') {
      return legalMoves.find(m => m.toAlgebraic() === 'O-O-O') ?? null;
    }

    // Try UCI notation (e.g., e2e4, e7e8q)
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(notation)) {
      const from = Position.fromAlgebraic(notation.slice(0, 2));
      const to = Position.fromAlgebraic(notation.slice(2, 4));
      const promotion = notation.length === 5 ? notation[4]?.toLowerCase() : null;

      for (const move of legalMoves) {
        if (move.from.equals(from) && move.to.equals(to)) {
          if (move.isPromotion()) {
            const promoChar = move.promotionPiece?.symbol().toLowerCase() || 'q';
            if (promotion === promoChar || (promotion === null && promoChar === 'q')) {
              return move;
            }
          } else if (promotion === null) {
            return move;
          }
        }
      }
      return null;
    }

    // Try algebraic notation (e.g., e4, Nf3, Bxe5, e8=Q)
    // Remove check/checkmate symbols
    const cleanNotation = notation.replace(/[+#]$/, '');

    for (const move of legalMoves) {
      if (move.toAlgebraic() === cleanNotation) {
        return move;
      }
    }

    // Try simplified pawn notation (e.g., "e4" matches "e4", "exd5" matches capture)
    // Already handled above by checking toAlgebraic

    return null;
  }

  private getStatusString(): string {
    if (this.game === null) return 'no-game';

    switch (this.game.status) {
      case GameStatus.InProgress:
        return 'in-progress';
      case GameStatus.WhiteWins:
        return 'white-wins';
      case GameStatus.BlackWins:
        return 'black-wins';
      case GameStatus.Draw:
        return 'draw';
      case GameStatus.Stalemate:
        return 'stalemate';
      default:
        return 'unknown';
    }
  }

  private boardToUnicode(): string {
    if (this.game === null) return '';

    const lines: string[] = [];
    lines.push('  a b c d e f g h');

    for (let rank = 7; rank >= 0; rank--) {
      let line = `${rank + 1} `;
      for (let file = 0; file <= 7; file++) {
        const pos = Position.of(file as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, rank as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7);
        const piece = this.game.board.getPieceAt(pos);
        const isLight = (file + rank) % 2 === 1;
        const char = piece !== null ? piece.toUnicode() : (isLight ? '·' : ' ');
        line += char + ' ';
      }
      lines.push(line);
    }

    return lines.join('\n');
  }
}
