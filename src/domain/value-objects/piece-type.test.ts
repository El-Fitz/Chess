import { describe, it, expect } from 'vitest';
import { PieceType } from './piece-type.js';

describe('PieceType', () => {
  describe('creation', () => {
    it('should have all six piece types', () => {
      expect(PieceType.King).toBeDefined();
      expect(PieceType.Queen).toBeDefined();
      expect(PieceType.Rook).toBeDefined();
      expect(PieceType.Bishop).toBeDefined();
      expect(PieceType.Knight).toBeDefined();
      expect(PieceType.Pawn).toBeDefined();
    });
  });

  describe('value', () => {
    it('should have correct material values', () => {
      expect(PieceType.King.value()).toBe(0); // King is invaluable
      expect(PieceType.Queen.value()).toBe(9);
      expect(PieceType.Rook.value()).toBe(5);
      expect(PieceType.Bishop.value()).toBe(3);
      expect(PieceType.Knight.value()).toBe(3);
      expect(PieceType.Pawn.value()).toBe(1);
    });
  });

  describe('symbol', () => {
    it('should return correct algebraic notation symbols', () => {
      expect(PieceType.King.symbol()).toBe('K');
      expect(PieceType.Queen.symbol()).toBe('Q');
      expect(PieceType.Rook.symbol()).toBe('R');
      expect(PieceType.Bishop.symbol()).toBe('B');
      expect(PieceType.Knight.symbol()).toBe('N');
      expect(PieceType.Pawn.symbol()).toBe('');
    });
  });

  describe('serialization', () => {
    it('should convert to string', () => {
      expect(PieceType.King.toString()).toBe('king');
      expect(PieceType.Queen.toString()).toBe('queen');
      expect(PieceType.Rook.toString()).toBe('rook');
      expect(PieceType.Bishop.toString()).toBe('bishop');
      expect(PieceType.Knight.toString()).toBe('knight');
      expect(PieceType.Pawn.toString()).toBe('pawn');
    });

    it('should parse from string', () => {
      expect(PieceType.fromString('king')).toBe(PieceType.King);
      expect(PieceType.fromString('queen')).toBe(PieceType.Queen);
      expect(PieceType.fromString('rook')).toBe(PieceType.Rook);
      expect(PieceType.fromString('bishop')).toBe(PieceType.Bishop);
      expect(PieceType.fromString('knight')).toBe(PieceType.Knight);
      expect(PieceType.fromString('pawn')).toBe(PieceType.Pawn);
    });

    it('should parse from symbol', () => {
      expect(PieceType.fromSymbol('K')).toBe(PieceType.King);
      expect(PieceType.fromSymbol('Q')).toBe(PieceType.Queen);
      expect(PieceType.fromSymbol('R')).toBe(PieceType.Rook);
      expect(PieceType.fromSymbol('B')).toBe(PieceType.Bishop);
      expect(PieceType.fromSymbol('N')).toBe(PieceType.Knight);
    });

    it('should throw for invalid string', () => {
      expect(() => PieceType.fromString('dragon')).toThrow('Invalid piece type: dragon');
    });
  });

  describe('equality', () => {
    it('should be equal to itself', () => {
      expect(PieceType.King.equals(PieceType.King)).toBe(true);
    });

    it('should not be equal to different type', () => {
      expect(PieceType.King.equals(PieceType.Queen)).toBe(false);
    });
  });

  describe('sliding pieces', () => {
    it('should identify sliding pieces', () => {
      expect(PieceType.Queen.isSliding()).toBe(true);
      expect(PieceType.Rook.isSliding()).toBe(true);
      expect(PieceType.Bishop.isSliding()).toBe(true);
      expect(PieceType.King.isSliding()).toBe(false);
      expect(PieceType.Knight.isSliding()).toBe(false);
      expect(PieceType.Pawn.isSliding()).toBe(false);
    });
  });
});
