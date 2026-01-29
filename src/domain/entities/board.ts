import { Position, File, Rank } from '../value-objects/position.js';
import { Color } from '../value-objects/color.js';
import { Piece } from './piece.js';

export interface PieceOnBoard {
  piece: Piece;
  position: Position;
}

export class Board {
  private constructor(private readonly squares: Map<string, Piece>) {}

  static empty(): Board {
    return new Board(new Map());
  }

  static initial(): Board {
    return Board.fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
  }

  static fromFen(fen: string): Board {
    const squares = new Map<string, Piece>();
    const ranks = fen.split('/');

    if (ranks.length !== 8) {
      throw new Error(`Invalid FEN: expected 8 ranks, got ${ranks.length}`);
    }

    for (let rankIndex = 7; rankIndex >= 0; rankIndex--) {
      const rankStr = ranks[7 - rankIndex];
      if (rankStr === undefined) {
        throw new Error(`Invalid FEN: missing rank ${rankIndex + 1}`);
      }

      let fileIndex = 0;
      for (const char of rankStr) {
        if (fileIndex > 7) {
          throw new Error(`Invalid FEN: too many squares in rank ${rankIndex + 1}`);
        }

        const digit = parseInt(char, 10);
        if (!isNaN(digit)) {
          fileIndex += digit;
        } else {
          const piece = Piece.fromFen(char);
          const pos = Position.of(fileIndex as File, rankIndex as Rank);
          squares.set(pos.toAlgebraic(), piece);
          fileIndex++;
        }
      }
    }

    return new Board(squares);
  }

  toFen(): string {
    const ranks: string[] = [];

    for (let rankIndex = 7; rankIndex >= 0; rankIndex--) {
      let rankStr = '';
      let emptyCount = 0;

      for (let fileIndex = 0; fileIndex <= 7; fileIndex++) {
        const pos = Position.of(fileIndex as File, rankIndex as Rank);
        const piece = this.getPieceAt(pos);

        if (piece === null) {
          emptyCount++;
        } else {
          if (emptyCount > 0) {
            rankStr += emptyCount.toString();
            emptyCount = 0;
          }
          rankStr += piece.toFen();
        }
      }

      if (emptyCount > 0) {
        rankStr += emptyCount.toString();
      }

      ranks.push(rankStr);
    }

    return ranks.join('/');
  }

  getPieceAt(position: Position): Piece | null {
    return this.squares.get(position.toAlgebraic()) ?? null;
  }

  setPiece(position: Position, piece: Piece): Board {
    const newSquares = new Map(this.squares);
    newSquares.set(position.toAlgebraic(), piece);
    return new Board(newSquares);
  }

  removePiece(position: Position): Board {
    const newSquares = new Map(this.squares);
    newSquares.delete(position.toAlgebraic());
    return new Board(newSquares);
  }

  movePiece(from: Position, to: Position): Board {
    const piece = this.getPieceAt(from);
    if (piece === null) {
      throw new Error(`No piece at ${from.toAlgebraic()}`);
    }
    return this.removePiece(from).setPiece(to, piece);
  }

  findKing(color: Color): Position | null {
    for (const [key, piece] of this.squares) {
      if (piece.isKing() && piece.color.equals(color)) {
        return Position.fromAlgebraic(key);
      }
    }
    return null;
  }

  getPiecesOfColor(color: Color): PieceOnBoard[] {
    const pieces: PieceOnBoard[] = [];
    for (const [key, piece] of this.squares) {
      if (piece.color.equals(color)) {
        pieces.push({ piece, position: Position.fromAlgebraic(key) });
      }
    }
    return pieces;
  }

  getAllPieces(): PieceOnBoard[] {
    const pieces: PieceOnBoard[] = [];
    for (const [key, piece] of this.squares) {
      pieces.push({ piece, position: Position.fromAlgebraic(key) });
    }
    return pieces;
  }

  isEmpty(position: Position): boolean {
    return this.getPieceAt(position) === null;
  }

  isOccupied(position: Position): boolean {
    return !this.isEmpty(position);
  }

  hasEnemyPiece(position: Position, color: Color): boolean {
    const piece = this.getPieceAt(position);
    return piece !== null && !piece.color.equals(color);
  }

  hasFriendlyPiece(position: Position, color: Color): boolean {
    const piece = this.getPieceAt(position);
    return piece !== null && piece.color.equals(color);
  }

  getMaterialCount(color: Color): number {
    let total = 0;
    for (const { piece } of this.getPiecesOfColor(color)) {
      total += piece.type.value();
    }
    return total;
  }

  toAscii(): string {
    const lines: string[] = [];
    lines.push('  a b c d e f g h');
    lines.push('  ┌─┬─┬─┬─┬─┬─┬─┬─┐');

    for (let rankIndex = 7; rankIndex >= 0; rankIndex--) {
      let line = `${rankIndex + 1} │`;
      for (let fileIndex = 0; fileIndex <= 7; fileIndex++) {
        const pos = Position.of(fileIndex as File, rankIndex as Rank);
        const piece = this.getPieceAt(pos);
        const char = piece !== null ? piece.toFen() : ' ';
        line += `${char}│`;
      }
      lines.push(line);
      if (rankIndex > 0) {
        lines.push('  ├─┼─┼─┼─┼─┼─┼─┼─┤');
      }
    }

    lines.push('  └─┴─┴─┴─┴─┴─┴─┴─┘');
    return lines.join('\n');
  }
}
