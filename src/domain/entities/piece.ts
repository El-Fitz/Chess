import { Color } from '../value-objects/color.js';
import { PieceType } from '../value-objects/piece-type.js';

const UNICODE_PIECES: Record<string, string> = {
  'white-king': '♔',
  'white-queen': '♕',
  'white-rook': '♖',
  'white-bishop': '♗',
  'white-knight': '♘',
  'white-pawn': '♙',
  'black-king': '♚',
  'black-queen': '♛',
  'black-rook': '♜',
  'black-bishop': '♝',
  'black-knight': '♞',
  'black-pawn': '♟',
};

const FEN_PIECES: Record<string, string> = {
  'white-king': 'K',
  'white-queen': 'Q',
  'white-rook': 'R',
  'white-bishop': 'B',
  'white-knight': 'N',
  'white-pawn': 'P',
  'black-king': 'k',
  'black-queen': 'q',
  'black-rook': 'r',
  'black-bishop': 'b',
  'black-knight': 'n',
  'black-pawn': 'p',
};

export class Piece {
  private constructor(
    public readonly color: Color,
    public readonly type: PieceType
  ) {}

  static create(color: Color, type: PieceType): Piece {
    return new Piece(color, type);
  }

  // White pieces
  static whiteKing(): Piece {
    return new Piece(Color.White, PieceType.King);
  }

  static whiteQueen(): Piece {
    return new Piece(Color.White, PieceType.Queen);
  }

  static whiteRook(): Piece {
    return new Piece(Color.White, PieceType.Rook);
  }

  static whiteBishop(): Piece {
    return new Piece(Color.White, PieceType.Bishop);
  }

  static whiteKnight(): Piece {
    return new Piece(Color.White, PieceType.Knight);
  }

  static whitePawn(): Piece {
    return new Piece(Color.White, PieceType.Pawn);
  }

  // Black pieces
  static blackKing(): Piece {
    return new Piece(Color.Black, PieceType.King);
  }

  static blackQueen(): Piece {
    return new Piece(Color.Black, PieceType.Queen);
  }

  static blackRook(): Piece {
    return new Piece(Color.Black, PieceType.Rook);
  }

  static blackBishop(): Piece {
    return new Piece(Color.Black, PieceType.Bishop);
  }

  static blackKnight(): Piece {
    return new Piece(Color.Black, PieceType.Knight);
  }

  static blackPawn(): Piece {
    return new Piece(Color.Black, PieceType.Pawn);
  }

  equals(other: Piece): boolean {
    return this.color.equals(other.color) && this.type.equals(other.type);
  }

  private getKey(): string {
    return `${this.color.toString()}-${this.type.toString()}`;
  }

  toFen(): string {
    const fen = FEN_PIECES[this.getKey()];
    if (fen === undefined) {
      throw new Error(`Unknown piece: ${this.getKey()}`);
    }
    return fen;
  }

  static fromFen(char: string): Piece {
    const isWhite = char === char.toUpperCase();
    const color = isWhite ? Color.White : Color.Black;

    switch (char.toLowerCase()) {
      case 'k':
        return new Piece(color, PieceType.King);
      case 'q':
        return new Piece(color, PieceType.Queen);
      case 'r':
        return new Piece(color, PieceType.Rook);
      case 'b':
        return new Piece(color, PieceType.Bishop);
      case 'n':
        return new Piece(color, PieceType.Knight);
      case 'p':
        return new Piece(color, PieceType.Pawn);
      default:
        throw new Error(`Invalid FEN piece character: ${char}`);
    }
  }

  toUnicode(): string {
    const unicode = UNICODE_PIECES[this.getKey()];
    if (unicode === undefined) {
      throw new Error(`Unknown piece: ${this.getKey()}`);
    }
    return unicode;
  }

  isWhite(): boolean {
    return this.color.isWhite();
  }

  isBlack(): boolean {
    return this.color.isBlack();
  }

  isKing(): boolean {
    return this.type.equals(PieceType.King);
  }

  isQueen(): boolean {
    return this.type.equals(PieceType.Queen);
  }

  isRook(): boolean {
    return this.type.equals(PieceType.Rook);
  }

  isBishop(): boolean {
    return this.type.equals(PieceType.Bishop);
  }

  isKnight(): boolean {
    return this.type.equals(PieceType.Knight);
  }

  isPawn(): boolean {
    return this.type.equals(PieceType.Pawn);
  }
}
