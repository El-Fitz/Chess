import { describe, it, expect } from 'vitest';
import { Position, File, Rank } from './position.js';

describe('Position', () => {
  describe('creation', () => {
    it('should create a position from file and rank', () => {
      const pos = Position.of(File.E, Rank.R4);
      expect(pos.file).toBe(File.E);
      expect(pos.rank).toBe(Rank.R4);
    });

    it('should create from algebraic notation', () => {
      const pos = Position.fromAlgebraic('e4');
      expect(pos.file).toBe(File.E);
      expect(pos.rank).toBe(Rank.R4);
    });

    it('should create from algebraic notation (uppercase)', () => {
      const pos = Position.fromAlgebraic('E4');
      expect(pos.file).toBe(File.E);
      expect(pos.rank).toBe(Rank.R4);
    });

    it('should throw for invalid algebraic notation', () => {
      expect(() => Position.fromAlgebraic('z9')).toThrow();
      expect(() => Position.fromAlgebraic('e0')).toThrow();
      expect(() => Position.fromAlgebraic('e9')).toThrow();
      expect(() => Position.fromAlgebraic('')).toThrow();
    });

    it('should create all corner positions', () => {
      expect(Position.fromAlgebraic('a1').toAlgebraic()).toBe('a1');
      expect(Position.fromAlgebraic('a8').toAlgebraic()).toBe('a8');
      expect(Position.fromAlgebraic('h1').toAlgebraic()).toBe('h1');
      expect(Position.fromAlgebraic('h8').toAlgebraic()).toBe('h8');
    });
  });

  describe('serialization', () => {
    it('should convert to algebraic notation', () => {
      const pos = Position.of(File.E, Rank.R4);
      expect(pos.toAlgebraic()).toBe('e4');
    });

    it('should convert to string (same as algebraic)', () => {
      const pos = Position.of(File.E, Rank.R4);
      expect(pos.toString()).toBe('e4');
    });
  });

  describe('equality', () => {
    it('should be equal to same position', () => {
      const pos1 = Position.of(File.E, Rank.R4);
      const pos2 = Position.of(File.E, Rank.R4);
      expect(pos1.equals(pos2)).toBe(true);
    });

    it('should not be equal to different position', () => {
      const pos1 = Position.of(File.E, Rank.R4);
      const pos2 = Position.of(File.D, Rank.R4);
      expect(pos1.equals(pos2)).toBe(false);
    });
  });

  describe('offset', () => {
    it('should create offset position', () => {
      const pos = Position.of(File.E, Rank.R4);
      const offset = pos.offset(1, 2);
      expect(offset?.toAlgebraic()).toBe('f6');
    });

    it('should return null for out of bounds offset', () => {
      const pos = Position.of(File.H, Rank.R8);
      expect(pos.offset(1, 0)).toBeNull();
      expect(pos.offset(0, 1)).toBeNull();
    });

    it('should handle negative offsets', () => {
      const pos = Position.of(File.E, Rank.R4);
      const offset = pos.offset(-2, -1);
      expect(offset?.toAlgebraic()).toBe('c3');
    });
  });

  describe('indices', () => {
    it('should return correct file index (0-7)', () => {
      expect(Position.fromAlgebraic('a1').fileIndex).toBe(0);
      expect(Position.fromAlgebraic('h1').fileIndex).toBe(7);
    });

    it('should return correct rank index (0-7)', () => {
      expect(Position.fromAlgebraic('a1').rankIndex).toBe(0);
      expect(Position.fromAlgebraic('a8').rankIndex).toBe(7);
    });
  });

  describe('color', () => {
    it('should identify light squares', () => {
      expect(Position.fromAlgebraic('a1').isLightSquare()).toBe(false);
      expect(Position.fromAlgebraic('a2').isLightSquare()).toBe(true);
      expect(Position.fromAlgebraic('h1').isLightSquare()).toBe(true);
      expect(Position.fromAlgebraic('h8').isLightSquare()).toBe(false);
    });

    it('should identify dark squares', () => {
      expect(Position.fromAlgebraic('a1').isDarkSquare()).toBe(true);
      expect(Position.fromAlgebraic('h8').isDarkSquare()).toBe(true);
    });
  });

  describe('all positions', () => {
    it('should return all 64 positions', () => {
      const all = Position.all();
      expect(all.length).toBe(64);
    });
  });
});
