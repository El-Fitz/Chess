import { describe, it, expect } from 'vitest';
import { Color } from './color.js';

describe('Color', () => {
  describe('creation', () => {
    it('should create White color', () => {
      const color = Color.White;
      expect(color.isWhite()).toBe(true);
      expect(color.isBlack()).toBe(false);
    });

    it('should create Black color', () => {
      const color = Color.Black;
      expect(color.isBlack()).toBe(true);
      expect(color.isWhite()).toBe(false);
    });
  });

  describe('opposite', () => {
    it('should return Black for White', () => {
      expect(Color.White.opposite()).toBe(Color.Black);
    });

    it('should return White for Black', () => {
      expect(Color.Black.opposite()).toBe(Color.White);
    });
  });

  describe('equality', () => {
    it('should be equal to itself', () => {
      expect(Color.White.equals(Color.White)).toBe(true);
      expect(Color.Black.equals(Color.Black)).toBe(true);
    });

    it('should not be equal to opposite color', () => {
      expect(Color.White.equals(Color.Black)).toBe(false);
      expect(Color.Black.equals(Color.White)).toBe(false);
    });
  });

  describe('serialization', () => {
    it('should convert to string', () => {
      expect(Color.White.toString()).toBe('white');
      expect(Color.Black.toString()).toBe('black');
    });

    it('should parse from string', () => {
      expect(Color.fromString('white')).toBe(Color.White);
      expect(Color.fromString('black')).toBe(Color.Black);
    });

    it('should throw for invalid string', () => {
      expect(() => Color.fromString('red')).toThrow('Invalid color: red');
    });
  });
});
