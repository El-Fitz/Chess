import { Board } from '../entities/board.js';
import { Game } from '../entities/game.js';
import { Move, MoveType } from '../entities/move.js';
import { Position, Rank } from '../value-objects/position.js';
import { Color } from '../value-objects/color.js';
import { MoveGenerator } from './move-generator.js';

const KNIGHT_OFFSETS: [number, number][] = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
];

const KING_OFFSETS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

const BISHOP_DIRECTIONS: [number, number][] = [
  [-1, -1], [-1, 1], [1, -1], [1, 1],
];

const ROOK_DIRECTIONS: [number, number][] = [
  [-1, 0], [1, 0], [0, -1], [0, 1],
];

export class CheckDetector {
  private readonly moveGenerator = new MoveGenerator();

  isSquareAttacked(board: Board, square: Position, byColor: Color): boolean {
    // Check for pawn attacks
    if (this.isAttackedByPawn(board, square, byColor)) {
      return true;
    }

    // Check for knight attacks
    if (this.isAttackedByKnight(board, square, byColor)) {
      return true;
    }

    // Check for king attacks
    if (this.isAttackedByKing(board, square, byColor)) {
      return true;
    }

    // Check for sliding piece attacks (bishop, rook, queen)
    if (this.isAttackedBySliding(board, square, byColor)) {
      return true;
    }

    return false;
  }

  private isAttackedByPawn(board: Board, square: Position, byColor: Color): boolean {
    const direction = byColor.isWhite() ? -1 : 1;

    for (const fileDelta of [-1, 1]) {
      const attackerPos = square.offset(fileDelta, direction);
      if (attackerPos === null) continue;

      const piece = board.getPieceAt(attackerPos);
      if (piece !== null && piece.isPawn() && piece.color.equals(byColor)) {
        return true;
      }
    }

    return false;
  }

  private isAttackedByKnight(board: Board, square: Position, byColor: Color): boolean {
    for (const [fileDelta, rankDelta] of KNIGHT_OFFSETS) {
      const attackerPos = square.offset(fileDelta, rankDelta);
      if (attackerPos === null) continue;

      const piece = board.getPieceAt(attackerPos);
      if (piece !== null && piece.isKnight() && piece.color.equals(byColor)) {
        return true;
      }
    }

    return false;
  }

  private isAttackedByKing(board: Board, square: Position, byColor: Color): boolean {
    for (const [fileDelta, rankDelta] of KING_OFFSETS) {
      const attackerPos = square.offset(fileDelta, rankDelta);
      if (attackerPos === null) continue;

      const piece = board.getPieceAt(attackerPos);
      if (piece !== null && piece.isKing() && piece.color.equals(byColor)) {
        return true;
      }
    }

    return false;
  }

  private isAttackedBySliding(board: Board, square: Position, byColor: Color): boolean {
    // Check diagonal attacks (bishop, queen)
    for (const [fileDelta, rankDelta] of BISHOP_DIRECTIONS) {
      let pos = square.offset(fileDelta, rankDelta);
      while (pos !== null) {
        const piece = board.getPieceAt(pos);
        if (piece !== null) {
          if (piece.color.equals(byColor) && (piece.isBishop() || piece.isQueen())) {
            return true;
          }
          break;
        }
        pos = pos.offset(fileDelta, rankDelta);
      }
    }

    // Check straight attacks (rook, queen)
    for (const [fileDelta, rankDelta] of ROOK_DIRECTIONS) {
      let pos = square.offset(fileDelta, rankDelta);
      while (pos !== null) {
        const piece = board.getPieceAt(pos);
        if (piece !== null) {
          if (piece.color.equals(byColor) && (piece.isRook() || piece.isQueen())) {
            return true;
          }
          break;
        }
        pos = pos.offset(fileDelta, rankDelta);
      }
    }

    return false;
  }

  isInCheck(game: Game, color: Color): boolean {
    const kingPos = game.board.findKing(color);
    if (kingPos === null) {
      return false;
    }
    return this.isSquareAttacked(game.board, kingPos, color.opposite());
  }

  isCheckmate(game: Game): boolean {
    if (!this.isInCheck(game, game.activeColor)) {
      return false;
    }
    return this.getLegalMoves(game).length === 0;
  }

  isStalemate(game: Game): boolean {
    if (this.isInCheck(game, game.activeColor)) {
      return false;
    }
    return this.getLegalMoves(game).length === 0;
  }

  getLegalMoves(game: Game): Move[] {
    const pseudoLegalMoves = this.moveGenerator.generateAllMoves(game);
    const legalMoves: Move[] = [];

    for (const move of pseudoLegalMoves) {
      if (this.isMoveLegal(game, move)) {
        legalMoves.push(move);
      }
    }

    return legalMoves;
  }

  private isMoveLegal(game: Game, move: Move): boolean {
    // For castling, check that king doesn't pass through attacked squares
    if (move.isCastle()) {
      return this.isCastleLegal(game, move);
    }

    // Apply the move and check if our king is in check
    const newGame = game.applyMove(move);
    const ourColor = move.piece.color;

    // After the move, it's opponent's turn, but we check if OUR king is attacked
    return !this.isInCheck(
      Game.fromFen(newGame.toFen().replace(/ [wb] /, ourColor.isWhite() ? ' w ' : ' b ')),
      ourColor
    );
  }

  private isCastleLegal(game: Game, move: Move): boolean {
    const color = move.piece.color;
    const opponent = color.opposite();

    // King cannot castle out of check
    if (this.isInCheck(game, color)) {
      return false;
    }

    // Determine squares the king passes through
    const isKingside = move.type === MoveType.KingsideCastle;
    const kingFile = move.from.file;
    const rank = move.from.rank;

    if (isKingside) {
      // King moves from e to g, passing through f
      const f = Position.of(kingFile + 1 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, rank);
      const g = Position.of(kingFile + 2 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, rank);

      if (this.isSquareAttacked(game.board, f, opponent) ||
          this.isSquareAttacked(game.board, g, opponent)) {
        return false;
      }
    } else {
      // King moves from e to c, passing through d
      const d = Position.of(kingFile - 1 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, rank);
      const c = Position.of(kingFile - 2 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, rank);

      if (this.isSquareAttacked(game.board, d, opponent) ||
          this.isSquareAttacked(game.board, c, opponent)) {
        return false;
      }
    }

    return true;
  }
}
