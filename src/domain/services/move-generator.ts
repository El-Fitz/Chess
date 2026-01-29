import { Game } from '../entities/game.js';
import { Move, MoveType } from '../entities/move.js';
import { Piece } from '../entities/piece.js';
import { Position, Rank } from '../value-objects/position.js';
import { PieceType } from '../value-objects/piece-type.js';
import { Color } from '../value-objects/color.js';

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

const QUEEN_DIRECTIONS: [number, number][] = [
  ...BISHOP_DIRECTIONS,
  ...ROOK_DIRECTIONS,
];

export class MoveGenerator {
  generateAllMoves(game: Game): Move[] {
    const moves: Move[] = [];
    const pieces = game.board.getPiecesOfColor(game.activeColor);

    for (const { position } of pieces) {
      moves.push(...this.generateMovesFrom(game, position));
    }

    return moves;
  }

  generateMovesFrom(game: Game, from: Position): Move[] {
    const piece = game.board.getPieceAt(from);
    if (piece === null) {
      return [];
    }

    if (!piece.color.equals(game.activeColor)) {
      return [];
    }

    if (piece.isPawn()) {
      return this.generatePawnMoves(game, from, piece);
    } else if (piece.isKnight()) {
      return this.generateKnightMoves(game, from, piece);
    } else if (piece.isBishop()) {
      return this.generateSlidingMoves(game, from, piece, BISHOP_DIRECTIONS);
    } else if (piece.isRook()) {
      return this.generateSlidingMoves(game, from, piece, ROOK_DIRECTIONS);
    } else if (piece.isQueen()) {
      return this.generateSlidingMoves(game, from, piece, QUEEN_DIRECTIONS);
    } else if (piece.isKing()) {
      return this.generateKingMoves(game, from, piece);
    }

    return [];
  }

  private generatePawnMoves(game: Game, from: Position, piece: Piece): Move[] {
    const moves: Move[] = [];
    const direction = piece.isWhite() ? 1 : -1;
    const startRank = piece.isWhite() ? Rank.R2 : Rank.R7;
    const promotionRank = piece.isWhite() ? Rank.R8 : Rank.R1;

    // Single push
    const oneAhead = from.offset(0, direction);
    if (oneAhead !== null && game.board.isEmpty(oneAhead)) {
      if (oneAhead.rank === promotionRank) {
        // Promotion
        moves.push(...this.generatePromotionMoves(piece, from, oneAhead));
      } else {
        moves.push(Move.normal(piece, from, oneAhead));
      }

      // Double push from starting position
      if (from.rank === startRank) {
        const twoAhead = from.offset(0, direction * 2);
        if (twoAhead !== null && game.board.isEmpty(twoAhead)) {
          moves.push(Move.normal(piece, from, twoAhead));
        }
      }
    }

    // Captures
    for (const fileDelta of [-1, 1]) {
      const captureSquare = from.offset(fileDelta, direction);
      if (captureSquare === null) continue;

      // Regular capture
      if (game.board.hasEnemyPiece(captureSquare, piece.color)) {
        const captured = game.board.getPieceAt(captureSquare)!;
        if (captureSquare.rank === promotionRank) {
          moves.push(...this.generatePromotionCaptureMoves(piece, from, captureSquare, captured));
        } else {
          moves.push(Move.capture(piece, from, captureSquare, captured));
        }
      }

      // En passant
      if (game.enPassantSquare !== null && captureSquare.equals(game.enPassantSquare)) {
        const capturedPawnRank = piece.isWhite() ? captureSquare.rank - 1 : captureSquare.rank + 1;
        const capturedPawnPos = Position.of(captureSquare.file, capturedPawnRank as Rank);
        const capturedPawn = game.board.getPieceAt(capturedPawnPos);
        if (capturedPawn !== null) {
          moves.push(Move.enPassant(piece, from, captureSquare, capturedPawn));
        }
      }
    }

    return moves;
  }

  private generatePromotionMoves(piece: Piece, from: Position, to: Position): Move[] {
    return [
      Move.promotion(piece, from, to, PieceType.Queen),
      Move.promotion(piece, from, to, PieceType.Rook),
      Move.promotion(piece, from, to, PieceType.Bishop),
      Move.promotion(piece, from, to, PieceType.Knight),
    ];
  }

  private generatePromotionCaptureMoves(piece: Piece, from: Position, to: Position, captured: Piece): Move[] {
    return [
      Move.promotionCapture(piece, from, to, PieceType.Queen, captured),
      Move.promotionCapture(piece, from, to, PieceType.Rook, captured),
      Move.promotionCapture(piece, from, to, PieceType.Bishop, captured),
      Move.promotionCapture(piece, from, to, PieceType.Knight, captured),
    ];
  }

  private generateKnightMoves(game: Game, from: Position, piece: Piece): Move[] {
    const moves: Move[] = [];

    for (const [fileDelta, rankDelta] of KNIGHT_OFFSETS) {
      const to = from.offset(fileDelta, rankDelta);
      if (to === null) continue;

      if (game.board.isEmpty(to)) {
        moves.push(Move.normal(piece, from, to));
      } else if (game.board.hasEnemyPiece(to, piece.color)) {
        const captured = game.board.getPieceAt(to)!;
        moves.push(Move.capture(piece, from, to, captured));
      }
    }

    return moves;
  }

  private generateSlidingMoves(
    game: Game,
    from: Position,
    piece: Piece,
    directions: [number, number][]
  ): Move[] {
    const moves: Move[] = [];

    for (const [fileDelta, rankDelta] of directions) {
      let to = from.offset(fileDelta, rankDelta);

      while (to !== null) {
        if (game.board.isEmpty(to)) {
          moves.push(Move.normal(piece, from, to));
          to = to.offset(fileDelta, rankDelta);
        } else if (game.board.hasEnemyPiece(to, piece.color)) {
          const captured = game.board.getPieceAt(to)!;
          moves.push(Move.capture(piece, from, to, captured));
          break;
        } else {
          // Friendly piece blocks
          break;
        }
      }
    }

    return moves;
  }

  private generateKingMoves(game: Game, from: Position, piece: Piece): Move[] {
    const moves: Move[] = [];

    // Normal moves
    for (const [fileDelta, rankDelta] of KING_OFFSETS) {
      const to = from.offset(fileDelta, rankDelta);
      if (to === null) continue;

      if (game.board.isEmpty(to)) {
        moves.push(Move.normal(piece, from, to));
      } else if (game.board.hasEnemyPiece(to, piece.color)) {
        const captured = game.board.getPieceAt(to)!;
        moves.push(Move.capture(piece, from, to, captured));
      }
    }

    // Castling
    moves.push(...this.generateCastlingMoves(game, from, piece));

    return moves;
  }

  private generateCastlingMoves(game: Game, from: Position, piece: Piece): Move[] {
    const moves: Move[] = [];
    const color = piece.color;

    // Kingside castle
    if (game.canCastleKingside(color)) {
      const f = from.offset(1, 0);
      const g = from.offset(2, 0);
      if (f !== null && g !== null && game.board.isEmpty(f) && game.board.isEmpty(g)) {
        moves.push(Move.kingsideCastle(piece, from, g));
      }
    }

    // Queenside castle
    if (game.canCastleQueenside(color)) {
      const d = from.offset(-1, 0);
      const c = from.offset(-2, 0);
      const b = from.offset(-3, 0);
      if (d !== null && c !== null && b !== null &&
          game.board.isEmpty(d) && game.board.isEmpty(c) && game.board.isEmpty(b)) {
        moves.push(Move.queensideCastle(piece, from, c));
      }
    }

    return moves;
  }
}
