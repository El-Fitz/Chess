import { describe, it, expect } from 'vitest';
import { CheckDetector } from './check-detector.js';
import { Game } from '../entities/game.js';
import { Position } from '../value-objects/position.js';
import { Color } from '../value-objects/color.js';

describe('CheckDetector', () => {
  const detector = new CheckDetector();

  describe('isSquareAttacked', () => {
    it('should detect square attacked by pawn', () => {
      const game = Game.fromFen('8/8/8/8/3p4/8/8/4K2k w - - 0 1');

      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e3'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('c3'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('d3'), Color.Black)).toBe(false);
    });

    it('should detect square attacked by knight', () => {
      const game = Game.fromFen('8/8/8/8/4n3/8/8/4K2k w - - 0 1');

      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('f2'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('d2'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e2'), Color.Black)).toBe(false);
    });

    it('should detect square attacked by bishop', () => {
      const game = Game.fromFen('8/8/8/8/4b3/8/8/4K2k w - - 0 1');

      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('h1'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('a8'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e5'), Color.Black)).toBe(false);
    });

    it('should detect square attacked by rook', () => {
      const game = Game.fromFen('8/8/8/8/4r3/8/8/4K2k w - - 0 1');

      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e8'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('a4'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('d3'), Color.Black)).toBe(false);
    });

    it('should detect square attacked by queen', () => {
      const game = Game.fromFen('8/8/8/8/4q3/8/8/4K2k w - - 0 1');

      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e8'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('h1'), Color.Black)).toBe(true);
    });

    it('should detect square attacked by king', () => {
      const game = Game.fromFen('8/8/8/8/4k3/8/8/4K3 w - - 0 1');

      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e5'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('d3'), Color.Black)).toBe(true);
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e2'), Color.Black)).toBe(false);
    });

    it('should respect blocking pieces', () => {
      const game = Game.fromFen('8/8/8/4P3/4r3/8/8/4K2k w - - 0 1');

      // Rook blocked by pawn, cannot attack e8
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e8'), Color.Black)).toBe(false);
      // But can still attack squares before the pawn
      expect(detector.isSquareAttacked(game.board, Position.fromAlgebraic('e3'), Color.Black)).toBe(true);
    });
  });

  describe('isInCheck', () => {
    it('should detect white king in check', () => {
      // Queen on e3 attacks king on e1 (same file)
      const game = Game.fromFen('8/8/8/8/8/4q3/8/4K2k w - - 0 1');

      expect(detector.isInCheck(game, Color.White)).toBe(true);
    });

    it('should detect black king in check', () => {
      // Queen on h3 attacks king on h1 (same file)
      const game = Game.fromFen('8/8/8/8/8/7Q/8/4K2k b - - 0 1');

      expect(detector.isInCheck(game, Color.Black)).toBe(true);
    });

    it('should detect no check in starting position', () => {
      const game = Game.newGame();

      expect(detector.isInCheck(game, Color.White)).toBe(false);
      expect(detector.isInCheck(game, Color.Black)).toBe(false);
    });

    it('should detect check from knight', () => {
      const game = Game.fromFen('8/8/8/8/8/5n2/8/4K2k w - - 0 1');

      expect(detector.isInCheck(game, Color.White)).toBe(true);
    });
  });

  describe('isCheckmate', () => {
    it('should detect Fools Mate', () => {
      // After 1. f3 e5 2. g4 Qh4#
      const game = Game.fromFen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');

      expect(detector.isCheckmate(game)).toBe(true);
    });

    it('should detect Scholars Mate', () => {
      // After 1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#
      const game = Game.fromFen('r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4');

      expect(detector.isCheckmate(game)).toBe(true);
    });

    it('should not be checkmate when king can escape', () => {
      const game = Game.fromFen('8/8/8/8/8/5q2/8/4K2k w - - 0 1');

      expect(detector.isCheckmate(game)).toBe(false);
    });

    it('should not be checkmate when check can be blocked', () => {
      const game = Game.fromFen('8/8/8/8/8/5q2/4N3/4K2k w - - 0 1');

      expect(detector.isCheckmate(game)).toBe(false);
    });

    it('should not be checkmate when attacker can be captured', () => {
      const game = Game.fromFen('8/8/8/8/8/4Rq2/8/4K2k w - - 0 1');

      expect(detector.isCheckmate(game)).toBe(false);
    });
  });

  describe('isStalemate', () => {
    it('should detect simple stalemate', () => {
      // White king on h1, black queen on f2, black king on g3
      // White has no legal moves but is not in check
      const game = Game.fromFen('8/8/8/8/8/6k1/5q2/7K w - - 0 1');

      expect(detector.isStalemate(game)).toBe(true);
    });

    it('should detect stalemate with more pieces', () => {
      // Classic stalemate: black king trapped in corner by queen and king
      const game = Game.fromFen('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1');

      expect(detector.isStalemate(game)).toBe(true);
    });

    it('should not be stalemate when moves are available', () => {
      const game = Game.newGame();

      expect(detector.isStalemate(game)).toBe(false);
    });

    it('should not be stalemate when in check', () => {
      // King on e1, queen on e3 - king IS in check
      const game = Game.fromFen('8/8/8/8/8/4q3/8/4K2k w - - 0 1');

      expect(detector.isStalemate(game)).toBe(false);
    });
  });

  describe('getLegalMoves', () => {
    it('should filter out moves that leave king in check', () => {
      // White king is in check from queen, only legal moves are to escape
      const game = Game.fromFen('8/8/8/8/8/4K2q/8/7k w - - 0 1');
      const legalMoves = detector.getLegalMoves(game);

      // All legal moves should be king moves that don't stay in check
      expect(legalMoves.length).toBeGreaterThan(0);
      expect(legalMoves.every(m => m.piece.isKing())).toBe(true);
    });

    it('should include castling only when not through check', () => {
      // White cannot castle kingside because f1 is attacked by black rook
      const game = Game.fromFen('4k3/8/8/8/8/5r2/8/R3K2R w KQ - 0 1');
      const legalMoves = detector.getLegalMoves(game);

      // Should not be able to castle kingside (goes through f1 which is attacked by rook on f3)
      const kingsideCastle = legalMoves.find(m => m.to.toAlgebraic() === 'g1' && m.isCastle());
      expect(kingsideCastle).toBeUndefined();
    });

    it('should allow pinned piece to move along pin line', () => {
      // Rook on e4 is pinned to king on e1 by queen on e8
      // But rook can move along the file
      const game = Game.fromFen('4q3/8/8/8/4R3/8/8/4K2k w - - 0 1');
      const legalMoves = detector.getLegalMoves(game);

      const rookMoves = legalMoves.filter(m => m.piece.isRook());
      // Rook should be able to move to e2, e3, e5, e6, e7, and capture on e8
      expect(rookMoves.length).toBe(6);
    });
  });
});
