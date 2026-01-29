import { describe, it, expect } from 'vitest';
import { ChessService } from './chess-service.js';
import { GameStatus } from '../../domain/index.js';

describe('ChessService', () => {
  describe('startGame', () => {
    it('should start a new game', () => {
      const service = new ChessService();
      const result = service.startGame();

      expect(result.success).toBe(true);
      expect(result.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      expect(result.turn).toBe('white');
      expect(result.status).toBe('in-progress');
    });

    it('should start game from custom FEN', () => {
      const service = new ChessService();
      const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
      const result = service.startGame(fen);

      expect(result.success).toBe(true);
      expect(result.fen).toBe(fen);
      expect(result.turn).toBe('black');
    });
  });

  describe('makeMove', () => {
    it('should make a valid move using UCI notation', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.makeMove('e2e4');

      expect(result.success).toBe(true);
      expect(result.move).toBe('e4');
      expect(result.turn).toBe('black');
    });

    it('should make a valid move using algebraic notation', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.makeMove('e4');

      expect(result.success).toBe(true);
      expect(result.move).toBe('e4');
    });

    it('should reject invalid move', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.makeMove('e2e5'); // Pawn can't move 3 squares

      expect(result.success).toBe(false);
      expect(result.error).toContain('Invalid');
    });

    it('should reject move when no game is active', () => {
      const service = new ChessService();
      const result = service.makeMove('e2e4');

      expect(result.success).toBe(false);
      expect(result.error).toContain('No active game');
    });

    it('should detect checkmate', () => {
      const service = new ChessService();
      // Set up position before Fool's mate
      service.startGame('rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2');
      const result = service.makeMove('Qh4');

      expect(result.success).toBe(true);
      expect(result.status).toBe('black-wins');
      expect(result.isCheckmate).toBe(true);
    });

    it('should handle castling', () => {
      const service = new ChessService();
      service.startGame('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
      const result = service.makeMove('O-O');

      expect(result.success).toBe(true);
      expect(result.move).toBe('O-O');
    });

    it('should handle pawn promotion', () => {
      const service = new ChessService();
      service.startGame('8/4P3/8/8/8/8/8/4K2k w - - 0 1');
      const result = service.makeMove('e8=Q');

      expect(result.success).toBe(true);
    });
  });

  describe('getLegalMoves', () => {
    it('should return legal moves for starting position', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.getLegalMoves();

      expect(result.success).toBe(true);
      expect(result.moves?.length).toBe(20);
    });

    it('should return moves from specific square', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.getLegalMoves('e2');

      expect(result.success).toBe(true);
      expect(result.moves?.length).toBe(2); // e3 and e4
    });

    it('should return empty for square with no piece', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.getLegalMoves('e4');

      expect(result.success).toBe(true);
      expect(result.moves?.length).toBe(0);
    });
  });

  describe('getGameState', () => {
    it('should return current game state', () => {
      const service = new ChessService();
      service.startGame();
      service.makeMove('e2e4');
      const state = service.getGameState();

      expect(state.success).toBe(true);
      expect(state.turn).toBe('black');
      expect(state.moveCount).toBe(1);
      expect(state.lastMove).toBe('e4');
    });

    it('should return error when no game', () => {
      const service = new ChessService();
      const state = service.getGameState();

      expect(state.success).toBe(false);
    });
  });

  describe('resign', () => {
    it('should allow white to resign', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.resign();

      expect(result.success).toBe(true);
      expect(result.status).toBe('black-wins');
    });

    it('should allow black to resign', () => {
      const service = new ChessService();
      service.startGame();
      service.makeMove('e2e4');
      const result = service.resign();

      expect(result.success).toBe(true);
      expect(result.status).toBe('white-wins');
    });
  });

  describe('getBoardDisplay', () => {
    it('should return ASCII board representation', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.getBoardDisplay();

      expect(result.success).toBe(true);
      expect(result.ascii).toContain('│R│N│B│Q│K│B│N│R│');
    });

    it('should return board as unicode', () => {
      const service = new ChessService();
      service.startGame();
      const result = service.getBoardDisplay('unicode');

      expect(result.success).toBe(true);
      expect(result.unicode).toBeDefined();
    });
  });
});
