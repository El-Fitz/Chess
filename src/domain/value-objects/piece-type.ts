export class PieceType {
  private static readonly KING = new PieceType('king', 'K', 0, false);
  private static readonly QUEEN = new PieceType('queen', 'Q', 9, true);
  private static readonly ROOK = new PieceType('rook', 'R', 5, true);
  private static readonly BISHOP = new PieceType('bishop', 'B', 3, true);
  private static readonly KNIGHT = new PieceType('knight', 'N', 3, false);
  private static readonly PAWN = new PieceType('pawn', '', 1, false);

  private constructor(
    private readonly name: string,
    private readonly sym: string,
    private readonly materialValue: number,
    private readonly sliding: boolean
  ) {}

  static get King(): PieceType {
    return PieceType.KING;
  }

  static get Queen(): PieceType {
    return PieceType.QUEEN;
  }

  static get Rook(): PieceType {
    return PieceType.ROOK;
  }

  static get Bishop(): PieceType {
    return PieceType.BISHOP;
  }

  static get Knight(): PieceType {
    return PieceType.KNIGHT;
  }

  static get Pawn(): PieceType {
    return PieceType.PAWN;
  }

  value(): number {
    return this.materialValue;
  }

  symbol(): string {
    return this.sym;
  }

  isSliding(): boolean {
    return this.sliding;
  }

  equals(other: PieceType): boolean {
    return this.name === other.name;
  }

  toString(): string {
    return this.name;
  }

  static fromString(value: string): PieceType {
    switch (value.toLowerCase()) {
      case 'king':
        return PieceType.King;
      case 'queen':
        return PieceType.Queen;
      case 'rook':
        return PieceType.Rook;
      case 'bishop':
        return PieceType.Bishop;
      case 'knight':
        return PieceType.Knight;
      case 'pawn':
        return PieceType.Pawn;
      default:
        throw new Error(`Invalid piece type: ${value}`);
    }
  }

  static fromSymbol(sym: string): PieceType {
    switch (sym.toUpperCase()) {
      case 'K':
        return PieceType.King;
      case 'Q':
        return PieceType.Queen;
      case 'R':
        return PieceType.Rook;
      case 'B':
        return PieceType.Bishop;
      case 'N':
        return PieceType.Knight;
      default:
        throw new Error(`Invalid piece symbol: ${sym}`);
    }
  }

  static all(): PieceType[] {
    return [
      PieceType.King,
      PieceType.Queen,
      PieceType.Rook,
      PieceType.Bishop,
      PieceType.Knight,
      PieceType.Pawn,
    ];
  }
}
