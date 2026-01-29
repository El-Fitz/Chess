import { Position } from '../value-objects/position.js';
import { PieceType } from '../value-objects/piece-type.js';
import { Piece } from './piece.js';

export enum MoveType {
  Normal = 'normal',
  Capture = 'capture',
  KingsideCastle = 'kingside-castle',
  QueensideCastle = 'queenside-castle',
  EnPassant = 'en-passant',
  Promotion = 'promotion',
  PromotionCapture = 'promotion-capture',
}

export class Move {
  private constructor(
    public readonly piece: Piece,
    public readonly from: Position,
    public readonly to: Position,
    public readonly type: MoveType,
    public readonly capturedPiece: Piece | null = null,
    public readonly promotionPiece: PieceType | null = null
  ) {}

  static normal(piece: Piece, from: Position, to: Position): Move {
    return new Move(piece, from, to, MoveType.Normal);
  }

  static capture(piece: Piece, from: Position, to: Position, captured: Piece): Move {
    return new Move(piece, from, to, MoveType.Capture, captured);
  }

  static promotion(piece: Piece, from: Position, to: Position, promoteTo: PieceType): Move {
    return new Move(piece, from, to, MoveType.Promotion, null, promoteTo);
  }

  static promotionCapture(
    piece: Piece,
    from: Position,
    to: Position,
    promoteTo: PieceType,
    captured: Piece
  ): Move {
    return new Move(piece, from, to, MoveType.PromotionCapture, captured, promoteTo);
  }

  static kingsideCastle(piece: Piece, from: Position, to: Position): Move {
    return new Move(piece, from, to, MoveType.KingsideCastle);
  }

  static queensideCastle(piece: Piece, from: Position, to: Position): Move {
    return new Move(piece, from, to, MoveType.QueensideCastle);
  }

  static enPassant(piece: Piece, from: Position, to: Position, captured: Piece): Move {
    return new Move(piece, from, to, MoveType.EnPassant, captured);
  }

  toUci(): string {
    const base = `${this.from.toAlgebraic()}${this.to.toAlgebraic()}`;
    if (this.promotionPiece !== null) {
      return `${base}${this.promotionPiece.symbol().toLowerCase() || 'q'}`;
    }
    return base;
  }

  static fromUci(uci: string, piece: Piece, captured: Piece | null = null): Move {
    if (uci.length < 4 || uci.length > 5) {
      throw new Error(`Invalid UCI notation: ${uci}`);
    }

    const from = Position.fromAlgebraic(uci.slice(0, 2));
    const to = Position.fromAlgebraic(uci.slice(2, 4));

    // Check for promotion
    if (uci.length === 5) {
      const promoChar = uci[4]?.toUpperCase();
      if (promoChar === undefined) {
        throw new Error(`Invalid promotion in UCI: ${uci}`);
      }
      const promoteTo = PieceType.fromSymbol(promoChar);
      if (captured !== null) {
        return Move.promotionCapture(piece, from, to, promoteTo, captured);
      }
      return Move.promotion(piece, from, to, promoteTo);
    }

    if (captured !== null) {
      return Move.capture(piece, from, to, captured);
    }
    return Move.normal(piece, from, to);
  }

  toAlgebraic(): string {
    // Castling
    if (this.type === MoveType.KingsideCastle) {
      return 'O-O';
    }
    if (this.type === MoveType.QueensideCastle) {
      return 'O-O-O';
    }

    let notation = '';

    // Piece symbol (empty for pawns)
    const symbol = this.piece.type.symbol();

    if (this.isCapture()) {
      if (this.piece.isPawn()) {
        // Pawn captures include file of origin
        notation = `${this.from.toAlgebraic()[0]}x${this.to.toAlgebraic()}`;
      } else {
        notation = `${symbol}x${this.to.toAlgebraic()}`;
      }
    } else {
      notation = `${symbol}${this.to.toAlgebraic()}`;
    }

    // Promotion
    if (this.promotionPiece !== null) {
      notation += `=${this.promotionPiece.symbol()}`;
    }

    return notation;
  }

  isCapture(): boolean {
    return (
      this.type === MoveType.Capture ||
      this.type === MoveType.EnPassant ||
      this.type === MoveType.PromotionCapture
    );
  }

  isCastle(): boolean {
    return this.type === MoveType.KingsideCastle || this.type === MoveType.QueensideCastle;
  }

  isPromotion(): boolean {
    return this.type === MoveType.Promotion || this.type === MoveType.PromotionCapture;
  }

  isEnPassant(): boolean {
    return this.type === MoveType.EnPassant;
  }

  equals(other: Move): boolean {
    return (
      this.from.equals(other.from) &&
      this.to.equals(other.to) &&
      this.type === other.type &&
      this.promotionPiece === other.promotionPiece
    );
  }
}
