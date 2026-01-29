import { Board } from './board.js';
import { Move, MoveType } from './move.js';
import { Piece } from './piece.js';
import { Color } from '../value-objects/color.js';
import { Position, Rank } from '../value-objects/position.js';
import { PieceType } from '../value-objects/piece-type.js';

export enum GameStatus {
  InProgress = 'in-progress',
  WhiteWins = 'white-wins',
  BlackWins = 'black-wins',
  Draw = 'draw',
  Stalemate = 'stalemate',
}

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export class Game {
  private constructor(
    public readonly board: Board,
    public readonly activeColor: Color,
    public readonly castlingRights: CastlingRights,
    public readonly enPassantSquare: Position | null,
    public readonly halfMoveClock: number,
    public readonly fullMoveNumber: number,
    public readonly status: GameStatus,
    public readonly moveHistory: Move[]
  ) {}

  static newGame(): Game {
    return new Game(
      Board.initial(),
      Color.White,
      {
        whiteKingside: true,
        whiteQueenside: true,
        blackKingside: true,
        blackQueenside: true,
      },
      null,
      0,
      1,
      GameStatus.InProgress,
      []
    );
  }

  static fromFen(fen: string): Game {
    const parts = fen.split(' ');
    if (parts.length !== 6) {
      throw new Error(`Invalid FEN: expected 6 parts, got ${parts.length}`);
    }

    const [boardFen, activeColorFen, castlingFen, enPassantFen, halfMoveClockFen, fullMoveNumberFen] = parts;

    if (!boardFen || !activeColorFen || !castlingFen || !enPassantFen || !halfMoveClockFen || !fullMoveNumberFen) {
      throw new Error('Invalid FEN: missing parts');
    }

    const board = Board.fromFen(boardFen);
    const activeColor = activeColorFen === 'w' ? Color.White : Color.Black;

    const castlingRights: CastlingRights = {
      whiteKingside: castlingFen.includes('K'),
      whiteQueenside: castlingFen.includes('Q'),
      blackKingside: castlingFen.includes('k'),
      blackQueenside: castlingFen.includes('q'),
    };

    const enPassantSquare = enPassantFen === '-' ? null : Position.fromAlgebraic(enPassantFen);
    const halfMoveClock = parseInt(halfMoveClockFen, 10);
    const fullMoveNumber = parseInt(fullMoveNumberFen, 10);

    return new Game(
      board,
      activeColor,
      castlingRights,
      enPassantSquare,
      halfMoveClock,
      fullMoveNumber,
      GameStatus.InProgress,
      []
    );
  }

  toFen(): string {
    const parts: string[] = [];

    // Board
    parts.push(this.board.toFen());

    // Active color
    parts.push(this.activeColor.isWhite() ? 'w' : 'b');

    // Castling rights
    let castling = '';
    if (this.castlingRights.whiteKingside) castling += 'K';
    if (this.castlingRights.whiteQueenside) castling += 'Q';
    if (this.castlingRights.blackKingside) castling += 'k';
    if (this.castlingRights.blackQueenside) castling += 'q';
    parts.push(castling || '-');

    // En passant
    parts.push(this.enPassantSquare?.toAlgebraic() ?? '-');

    // Half-move clock
    parts.push(this.halfMoveClock.toString());

    // Full move number
    parts.push(this.fullMoveNumber.toString());

    return parts.join(' ');
  }

  get moveCount(): number {
    return this.moveHistory.length;
  }

  canCastleKingside(color: Color): boolean {
    return color.isWhite() ? this.castlingRights.whiteKingside : this.castlingRights.blackKingside;
  }

  canCastleQueenside(color: Color): boolean {
    return color.isWhite() ? this.castlingRights.whiteQueenside : this.castlingRights.blackQueenside;
  }

  applyMove(move: Move): Game {
    let newBoard = this.board;
    let newCastlingRights = { ...this.castlingRights };
    let newEnPassantSquare: Position | null = null;
    let newHalfMoveClock = this.halfMoveClock + 1;

    // Handle different move types
    switch (move.type) {
      case MoveType.Normal:
        newBoard = newBoard.movePiece(move.from, move.to);
        break;

      case MoveType.Capture:
        newBoard = newBoard.removePiece(move.to).movePiece(move.from, move.to);
        newHalfMoveClock = 0;
        break;

      case MoveType.KingsideCastle:
        newBoard = newBoard.movePiece(move.from, move.to);
        // Move the rook
        if (this.activeColor.isWhite()) {
          newBoard = newBoard.movePiece(Position.fromAlgebraic('h1'), Position.fromAlgebraic('f1'));
        } else {
          newBoard = newBoard.movePiece(Position.fromAlgebraic('h8'), Position.fromAlgebraic('f8'));
        }
        break;

      case MoveType.QueensideCastle:
        newBoard = newBoard.movePiece(move.from, move.to);
        // Move the rook
        if (this.activeColor.isWhite()) {
          newBoard = newBoard.movePiece(Position.fromAlgebraic('a1'), Position.fromAlgebraic('d1'));
        } else {
          newBoard = newBoard.movePiece(Position.fromAlgebraic('a8'), Position.fromAlgebraic('d8'));
        }
        break;

      case MoveType.EnPassant:
        newBoard = newBoard.movePiece(move.from, move.to);
        // Remove the captured pawn (it's on a different square)
        const capturedPawnRank = this.activeColor.isWhite() ? move.to.rank - 1 : move.to.rank + 1;
        const capturedPawnPos = Position.of(move.to.file, capturedPawnRank as Rank);
        newBoard = newBoard.removePiece(capturedPawnPos);
        newHalfMoveClock = 0;
        break;

      case MoveType.Promotion:
        newBoard = newBoard.removePiece(move.from);
        const promotedPiece = Piece.create(this.activeColor, move.promotionPiece!);
        newBoard = newBoard.setPiece(move.to, promotedPiece);
        newHalfMoveClock = 0;
        break;

      case MoveType.PromotionCapture:
        newBoard = newBoard.removePiece(move.from).removePiece(move.to);
        const promotedCapturePiece = Piece.create(this.activeColor, move.promotionPiece!);
        newBoard = newBoard.setPiece(move.to, promotedCapturePiece);
        newHalfMoveClock = 0;
        break;
    }

    // Reset half-move clock on pawn move
    if (move.piece.isPawn()) {
      newHalfMoveClock = 0;
    }

    // Set en passant square for double pawn push
    if (move.piece.isPawn()) {
      const rankDiff = Math.abs(move.to.rank - move.from.rank);
      if (rankDiff === 2) {
        const epRank = this.activeColor.isWhite() ? Rank.R3 : Rank.R6;
        newEnPassantSquare = Position.of(move.from.file, epRank);
      }
    }

    // Update castling rights
    if (move.piece.isKing()) {
      if (this.activeColor.isWhite()) {
        newCastlingRights.whiteKingside = false;
        newCastlingRights.whiteQueenside = false;
      } else {
        newCastlingRights.blackKingside = false;
        newCastlingRights.blackQueenside = false;
      }
    }

    if (move.piece.isRook()) {
      if (this.activeColor.isWhite()) {
        if (move.from.toAlgebraic() === 'h1') newCastlingRights.whiteKingside = false;
        if (move.from.toAlgebraic() === 'a1') newCastlingRights.whiteQueenside = false;
      } else {
        if (move.from.toAlgebraic() === 'h8') newCastlingRights.blackKingside = false;
        if (move.from.toAlgebraic() === 'a8') newCastlingRights.blackQueenside = false;
      }
    }

    // Update full move number (increments after Black moves)
    const newFullMoveNumber = this.activeColor.isBlack()
      ? this.fullMoveNumber + 1
      : this.fullMoveNumber;

    return new Game(
      newBoard,
      this.activeColor.opposite(),
      newCastlingRights,
      newEnPassantSquare,
      newHalfMoveClock,
      newFullMoveNumber,
      this.status,
      [...this.moveHistory, move]
    );
  }

  setStatus(status: GameStatus): Game {
    return new Game(
      this.board,
      this.activeColor,
      this.castlingRights,
      this.enPassantSquare,
      this.halfMoveClock,
      this.fullMoveNumber,
      status,
      this.moveHistory
    );
  }
}
