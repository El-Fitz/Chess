import { describe, it, expect } from 'vitest';
import { Piece } from './piece.js';
import { Color } from '../value-objects/color.js';
import { PieceType } from '../value-objects/piece-type.js';
import { Position } from '../value-objects/position.js';

describe('Piece', () => {
  describe('creation', () => {
    it('should create a piece with color and type', () => {
      const piece = Piece.create(Color.White, PieceType.King);
      expect(piece.color).toBe(Color.White);
      expect(piece.type).toBe(PieceType.King);
    });

    it('should create white pieces', () => {
      const whiteKing = Piece.whiteKing();
      expect(whiteKing.color).toBe(Color.White);
      expect(whiteKing.type).toBe(PieceType.King);
    });

    it('should create black pieces', () => {
      const blackQueen = Piece.blackQueen();
      expect(blackQueen.color).toBe(Color.Black);
      expect(blackQueen.type).toBe(PieceType.Queen);
    });
  });

  describe('factory methods', () => {
    it('should create all white pieces', () => {
      expect(Piece.whiteKing().type).toBe(PieceType.King);
      expect(Piece.whiteQueen().type).toBe(PieceType.Queen);
      expect(Piece.whiteRook().type).toBe(PieceType.Rook);
      expect(Piece.whiteBishop().type).toBe(PieceType.Bishop);
      expect(Piece.whiteKnight().type).toBe(PieceType.Knight);
      expect(Piece.whitePawn().type).toBe(PieceType.Pawn);
    });

    it('should create all black pieces', () => {
      expect(Piece.blackKing().type).toBe(PieceType.King);
      expect(Piece.blackQueen().type).toBe(PieceType.Queen);
      expect(Piece.blackRook().type).toBe(PieceType.Rook);
      expect(Piece.blackBishop().type).toBe(PieceType.Bishop);
      expect(Piece.blackKnight().type).toBe(PieceType.Knight);
      expect(Piece.blackPawn().type).toBe(PieceType.Pawn);
    });
  });

  describe('equality', () => {
    it('should be equal to piece with same color and type', () => {
      const piece1 = Piece.whiteKing();
      const piece2 = Piece.whiteKing();
      expect(piece1.equals(piece2)).toBe(true);
    });

    it('should not be equal to piece with different color', () => {
      const white = Piece.whiteKing();
      const black = Piece.blackKing();
      expect(white.equals(black)).toBe(false);
    });

    it('should not be equal to piece with different type', () => {
      const king = Piece.whiteKing();
      const queen = Piece.whiteQueen();
      expect(king.equals(queen)).toBe(false);
    });
  });

  describe('FEN notation', () => {
    it('should convert to FEN character', () => {
      expect(Piece.whiteKing().toFen()).toBe('K');
      expect(Piece.whiteQueen().toFen()).toBe('Q');
      expect(Piece.whiteRook().toFen()).toBe('R');
      expect(Piece.whiteBishop().toFen()).toBe('B');
      expect(Piece.whiteKnight().toFen()).toBe('N');
      expect(Piece.whitePawn().toFen()).toBe('P');

      expect(Piece.blackKing().toFen()).toBe('k');
      expect(Piece.blackQueen().toFen()).toBe('q');
      expect(Piece.blackRook().toFen()).toBe('r');
      expect(Piece.blackBishop().toFen()).toBe('b');
      expect(Piece.blackKnight().toFen()).toBe('n');
      expect(Piece.blackPawn().toFen()).toBe('p');
    });

    it('should parse from FEN character', () => {
      expect(Piece.fromFen('K').equals(Piece.whiteKing())).toBe(true);
      expect(Piece.fromFen('q').equals(Piece.blackQueen())).toBe(true);
      expect(Piece.fromFen('N').equals(Piece.whiteKnight())).toBe(true);
      expect(Piece.fromFen('p').equals(Piece.blackPawn())).toBe(true);
    });

    it('should throw for invalid FEN character', () => {
      expect(() => Piece.fromFen('x')).toThrow();
    });
  });

  describe('unicode symbols', () => {
    it('should return unicode chess symbols', () => {
      expect(Piece.whiteKing().toUnicode()).toBe('♔');
      expect(Piece.whiteQueen().toUnicode()).toBe('♕');
      expect(Piece.whiteRook().toUnicode()).toBe('♖');
      expect(Piece.whiteBishop().toUnicode()).toBe('♗');
      expect(Piece.whiteKnight().toUnicode()).toBe('♘');
      expect(Piece.whitePawn().toUnicode()).toBe('♙');

      expect(Piece.blackKing().toUnicode()).toBe('♚');
      expect(Piece.blackQueen().toUnicode()).toBe('♛');
      expect(Piece.blackRook().toUnicode()).toBe('♜');
      expect(Piece.blackBishop().toUnicode()).toBe('♝');
      expect(Piece.blackKnight().toUnicode()).toBe('♞');
      expect(Piece.blackPawn().toUnicode()).toBe('♟');
    });
  });

  describe('queries', () => {
    it('should identify piece color', () => {
      expect(Piece.whiteKing().isWhite()).toBe(true);
      expect(Piece.whiteKing().isBlack()).toBe(false);
      expect(Piece.blackKing().isWhite()).toBe(false);
      expect(Piece.blackKing().isBlack()).toBe(true);
    });

    it('should identify piece type', () => {
      expect(Piece.whiteKing().isKing()).toBe(true);
      expect(Piece.whiteQueen().isQueen()).toBe(true);
      expect(Piece.whiteRook().isRook()).toBe(true);
      expect(Piece.whiteBishop().isBishop()).toBe(true);
      expect(Piece.whiteKnight().isKnight()).toBe(true);
      expect(Piece.whitePawn().isPawn()).toBe(true);
    });
  });
});
