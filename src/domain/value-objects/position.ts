export enum File {
  A = 0,
  B = 1,
  C = 2,
  D = 3,
  E = 4,
  F = 5,
  G = 6,
  H = 7,
}

export enum Rank {
  R1 = 0,
  R2 = 1,
  R3 = 2,
  R4 = 3,
  R5 = 4,
  R6 = 5,
  R7 = 6,
  R8 = 7,
}

const FILE_CHARS = 'abcdefgh';
const RANK_CHARS = '12345678';

export class Position {
  private static readonly cache: Map<string, Position> = new Map();

  private constructor(
    public readonly file: File,
    public readonly rank: Rank
  ) {}

  static of(file: File, rank: Rank): Position {
    const key = `${file},${rank}`;
    let pos = Position.cache.get(key);
    if (pos === undefined) {
      pos = new Position(file, rank);
      Position.cache.set(key, pos);
    }
    return pos;
  }

  static fromAlgebraic(notation: string): Position {
    if (notation.length !== 2) {
      throw new Error(`Invalid algebraic notation: ${notation}`);
    }

    const fileChar = notation[0]?.toLowerCase();
    const rankChar = notation[1];

    if (fileChar === undefined || rankChar === undefined) {
      throw new Error(`Invalid algebraic notation: ${notation}`);
    }

    const fileIndex = FILE_CHARS.indexOf(fileChar);
    const rankIndex = RANK_CHARS.indexOf(rankChar);

    if (fileIndex === -1) {
      throw new Error(`Invalid file in algebraic notation: ${notation}`);
    }
    if (rankIndex === -1) {
      throw new Error(`Invalid rank in algebraic notation: ${notation}`);
    }

    return Position.of(fileIndex as File, rankIndex as Rank);
  }

  get fileIndex(): number {
    return this.file;
  }

  get rankIndex(): number {
    return this.rank;
  }

  toAlgebraic(): string {
    const fileChar = FILE_CHARS[this.file];
    const rankChar = RANK_CHARS[this.rank];
    if (fileChar === undefined || rankChar === undefined) {
      throw new Error('Invalid position');
    }
    return `${fileChar}${rankChar}`;
  }

  toString(): string {
    return this.toAlgebraic();
  }

  equals(other: Position): boolean {
    return this.file === other.file && this.rank === other.rank;
  }

  offset(fileDelta: number, rankDelta: number): Position | null {
    const newFile = this.file + fileDelta;
    const newRank = this.rank + rankDelta;

    if (newFile < 0 || newFile > 7 || newRank < 0 || newRank > 7) {
      return null;
    }

    return Position.of(newFile as File, newRank as Rank);
  }

  isLightSquare(): boolean {
    return (this.file + this.rank) % 2 === 1;
  }

  isDarkSquare(): boolean {
    return !this.isLightSquare();
  }

  static all(): Position[] {
    const positions: Position[] = [];
    for (let file = 0; file <= 7; file++) {
      for (let rank = 0; rank <= 7; rank++) {
        positions.push(Position.of(file as File, rank as Rank));
      }
    }
    return positions;
  }
}
