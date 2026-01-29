import { describe, it, expect } from 'vitest';
import { ChessEngine } from './chess-engine.js';

describe('ChessEngine', () => {
  it('should start a new game', () => {
    const engine = new ChessEngine();
    const state = engine.getState();

    expect(state.turn).toBe('white');
    expect(state.status).toBe('in-progress');
    expect(state.moveCount).toBe(0);
  });

  it('should make moves', () => {
    const engine = new ChessEngine();
    const result = engine.move('e4');

    expect(result.success).toBe(true);
    expect(result.san).toBe('e4');
    expect(result.turn).toBe('black');
  });

  it('should detect checkmate', () => {
    const engine = new ChessEngine();
    engine.move('f3');
    engine.move('e5');
    engine.move('g4');
    const result = engine.move('Qh4');

    expect(result.isCheckmate).toBe(true);
    expect(result.status).toBe('black-wins');
  });

  it('should get legal moves', () => {
    const engine = new ChessEngine();
    const moves = engine.getLegalMoves();

    expect(moves.length).toBe(20);
  });

  it('should get legal moves from square', () => {
    const engine = new ChessEngine();
    const moves = engine.getLegalMoves('e2');

    expect(moves.length).toBe(2);
    expect(moves.some(m => m.san === 'e3')).toBe(true);
    expect(moves.some(m => m.san === 'e4')).toBe(true);
  });

  it('should display board', () => {
    const engine = new ChessEngine();
    const unicode = engine.unicodeBoard();

    expect(unicode).toContain('♔');
    expect(unicode).toContain('♚');
  });
});
