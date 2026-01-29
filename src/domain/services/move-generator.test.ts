import { describe, it, expect } from 'vitest';
import { MoveGenerator } from './move-generator.js';
import { Game } from '../entities/game.js';
import { Position } from '../value-objects/position.js';
import { Color } from '../value-objects/color.js';

describe('MoveGenerator', () => {
  const generator = new MoveGenerator();

  describe('pawn moves', () => {
    it('should generate single pawn push', () => {
      const game = Game.newGame();
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e2'));

      const singlePush = moves.find(m => m.to.toAlgebraic() === 'e3');
      expect(singlePush).toBeDefined();
    });

    it('should generate double pawn push from starting position', () => {
      const game = Game.newGame();
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e2'));

      const doublePush = moves.find(m => m.to.toAlgebraic() === 'e4');
      expect(doublePush).toBeDefined();
    });

    it('should not generate double push if blocked', () => {
      const game = Game.fromFen('rnbqkbnr/pppppppp/8/8/8/4P3/PPPP1PPP/RNBQKBNR w KQkq - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e2'));

      const doublePush = moves.find(m => m.to.toAlgebraic() === 'e4');
      expect(doublePush).toBeUndefined();
    });

    it('should generate pawn captures', () => {
      const game = Game.fromFen('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      const capture = moves.find(m => m.to.toAlgebraic() === 'd5');
      expect(capture).toBeDefined();
      expect(capture?.isCapture()).toBe(true);
    });

    it('should generate en passant capture', () => {
      const game = Game.fromFen('rnbqkbnr/pppp1ppp/8/4pP2/8/8/PPPPP1PP/RNBQKBNR w KQkq e6 0 3');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('f5'));

      const enPassant = moves.find(m => m.to.toAlgebraic() === 'e6' && m.isEnPassant());
      expect(enPassant).toBeDefined();
    });

    it('should generate promotion moves', () => {
      const game = Game.fromFen('8/4P3/8/8/8/8/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e7'));

      // Should have 4 promotion options (Q, R, B, N)
      expect(moves.length).toBe(4);
      expect(moves.every(m => m.isPromotion())).toBe(true);
    });
  });

  describe('knight moves', () => {
    it('should generate all knight moves from center', () => {
      const game = Game.fromFen('8/8/8/8/4N3/8/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      // Knight in center can reach 8 squares
      expect(moves.length).toBe(8);
    });

    it('should generate knight moves from corner', () => {
      const game = Game.fromFen('N7/8/8/8/8/8/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('a8'));

      // Knight in corner can reach 2 squares
      expect(moves.length).toBe(2);
    });

    it('should not capture friendly pieces', () => {
      const game = Game.fromFen('8/8/8/8/4N3/2N5/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      // c3 is occupied by friendly knight
      const toC3 = moves.find(m => m.to.toAlgebraic() === 'c3');
      expect(toC3).toBeUndefined();
    });
  });

  describe('bishop moves', () => {
    it('should generate diagonal moves', () => {
      const game = Game.fromFen('8/8/8/8/4B3/8/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      // Check that it reaches corners
      expect(moves.some(m => m.to.toAlgebraic() === 'h7')).toBe(true);
      expect(moves.some(m => m.to.toAlgebraic() === 'a8')).toBe(true);
      expect(moves.some(m => m.to.toAlgebraic() === 'h1')).toBe(true);
      expect(moves.some(m => m.to.toAlgebraic() === 'b1')).toBe(true);
    });

    it('should stop at blocking pieces', () => {
      const game = Game.fromFen('8/8/8/3P4/4B3/8/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      // d5 is blocked by friendly pawn
      expect(moves.some(m => m.to.toAlgebraic() === 'd5')).toBe(false);
      expect(moves.some(m => m.to.toAlgebraic() === 'c6')).toBe(false);
    });

    it('should capture enemy pieces', () => {
      const game = Game.fromFen('8/8/8/3p4/4B3/8/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      const capture = moves.find(m => m.to.toAlgebraic() === 'd5');
      expect(capture).toBeDefined();
      expect(capture?.isCapture()).toBe(true);
    });
  });

  describe('rook moves', () => {
    it('should generate horizontal and vertical moves', () => {
      const game = Game.fromFen('8/8/8/8/4R3/8/8/K6k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      // Check edges
      expect(moves.some(m => m.to.toAlgebraic() === 'e8')).toBe(true);
      expect(moves.some(m => m.to.toAlgebraic() === 'e1')).toBe(true);
      expect(moves.some(m => m.to.toAlgebraic() === 'a4')).toBe(true);
      expect(moves.some(m => m.to.toAlgebraic() === 'h4')).toBe(true);
    });
  });

  describe('queen moves', () => {
    it('should combine bishop and rook moves', () => {
      const game = Game.fromFen('8/8/8/8/4Q3/8/8/4K2k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      // Should reach both diagonals and straight lines
      expect(moves.some(m => m.to.toAlgebraic() === 'h7')).toBe(true); // diagonal
      expect(moves.some(m => m.to.toAlgebraic() === 'e8')).toBe(true); // vertical
      expect(moves.some(m => m.to.toAlgebraic() === 'a4')).toBe(true); // horizontal
    });
  });

  describe('king moves', () => {
    it('should generate moves to adjacent squares', () => {
      const game = Game.fromFen('8/8/8/8/4K3/8/8/7k w - - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e4'));

      expect(moves.length).toBe(8);
    });

    it('should generate kingside castle when available', () => {
      const game = Game.fromFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e1'));

      const castle = moves.find(m => m.to.toAlgebraic() === 'g1');
      expect(castle).toBeDefined();
      expect(castle?.isCastle()).toBe(true);
    });

    it('should generate queenside castle when available', () => {
      const game = Game.fromFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e1'));

      const castle = moves.find(m => m.to.toAlgebraic() === 'c1');
      expect(castle).toBeDefined();
      expect(castle?.isCastle()).toBe(true);
    });

    it('should not castle when path is blocked', () => {
      const game = Game.fromFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R2QK2R w KQkq - 0 1');
      const moves = generator.generateMovesFrom(game, Position.fromAlgebraic('e1'));

      const castle = moves.find(m => m.to.toAlgebraic() === 'c1');
      expect(castle).toBeUndefined();
    });
  });

  describe('all legal moves', () => {
    it('should generate all moves for starting position', () => {
      const game = Game.newGame();
      const moves = generator.generateAllMoves(game);

      // Initial position: 16 pawn moves + 4 knight moves = 20
      expect(moves.length).toBe(20);
    });

    it('should generate only current player moves', () => {
      const game = Game.newGame();
      const moves = generator.generateAllMoves(game);

      // All moves should be for white pieces
      expect(moves.every(m => m.piece.isWhite())).toBe(true);
    });
  });
});
