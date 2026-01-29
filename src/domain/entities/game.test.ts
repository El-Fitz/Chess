import { describe, it, expect } from 'vitest';
import { Game, GameStatus, CastlingRights } from './game.js';
import { Color } from '../value-objects/color.js';
import { Position } from '../value-objects/position.js';
import { Move } from './move.js';
import { Piece } from './piece.js';
import { PieceType } from '../value-objects/piece-type.js';

describe('Game', () => {
  describe('creation', () => {
    it('should create a new game with initial position', () => {
      const game = Game.newGame();

      expect(game.activeColor).toBe(Color.White);
      expect(game.status).toBe(GameStatus.InProgress);
      expect(game.moveCount).toBe(0);
      expect(game.fullMoveNumber).toBe(1);
      expect(game.halfMoveClock).toBe(0);
    });

    it('should have initial castling rights', () => {
      const game = Game.newGame();

      expect(game.canCastleKingside(Color.White)).toBe(true);
      expect(game.canCastleQueenside(Color.White)).toBe(true);
      expect(game.canCastleKingside(Color.Black)).toBe(true);
      expect(game.canCastleQueenside(Color.Black)).toBe(true);
    });

    it('should have no en passant square initially', () => {
      const game = Game.newGame();
      expect(game.enPassantSquare).toBeNull();
    });
  });

  describe('FEN parsing', () => {
    it('should parse full FEN string', () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
      const game = Game.fromFen(fen);

      expect(game.activeColor).toBe(Color.Black);
      expect(game.enPassantSquare?.toAlgebraic()).toBe('e3');
      expect(game.halfMoveClock).toBe(0);
      expect(game.fullMoveNumber).toBe(1);
    });

    it('should parse position with limited castling rights', () => {
      const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Kq - 0 1';
      const game = Game.fromFen(fen);

      expect(game.canCastleKingside(Color.White)).toBe(true);
      expect(game.canCastleQueenside(Color.White)).toBe(false);
      expect(game.canCastleKingside(Color.Black)).toBe(false);
      expect(game.canCastleQueenside(Color.Black)).toBe(true);
    });

    it('should parse position with no castling rights', () => {
      const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w - - 0 1';
      const game = Game.fromFen(fen);

      expect(game.canCastleKingside(Color.White)).toBe(false);
      expect(game.canCastleQueenside(Color.White)).toBe(false);
      expect(game.canCastleKingside(Color.Black)).toBe(false);
      expect(game.canCastleQueenside(Color.Black)).toBe(false);
    });

    it('should generate FEN string', () => {
      const game = Game.newGame();
      expect(game.toFen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    });

    it('should round-trip FEN correctly', () => {
      const positions = [
        'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
        'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',
        'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      ];

      for (const fen of positions) {
        const game = Game.fromFen(fen);
        expect(game.toFen()).toBe(fen);
      }
    });
  });

  describe('making moves', () => {
    it('should apply a pawn move', () => {
      const game = Game.newGame();
      const move = Move.normal(
        Piece.whitePawn(),
        Position.fromAlgebraic('e2'),
        Position.fromAlgebraic('e4')
      );

      const newGame = game.applyMove(move);

      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e4'))?.equals(Piece.whitePawn())).toBe(true);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e2'))).toBeNull();
      expect(newGame.activeColor).toBe(Color.Black);
    });

    it('should set en passant square for double pawn push', () => {
      const game = Game.newGame();
      const move = Move.normal(
        Piece.whitePawn(),
        Position.fromAlgebraic('e2'),
        Position.fromAlgebraic('e4')
      );

      const newGame = game.applyMove(move);
      expect(newGame.enPassantSquare?.toAlgebraic()).toBe('e3');
    });

    it('should clear en passant after non-pawn move', () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
      const game = Game.fromFen(fen);
      const move = Move.normal(
        Piece.blackKnight(),
        Position.fromAlgebraic('g8'),
        Position.fromAlgebraic('f6')
      );

      const newGame = game.applyMove(move);
      expect(newGame.enPassantSquare).toBeNull();
    });

    it('should increment move counters correctly', () => {
      let game = Game.newGame();

      // White moves
      const e4 = Move.normal(Piece.whitePawn(), Position.fromAlgebraic('e2'), Position.fromAlgebraic('e4'));
      game = game.applyMove(e4);
      expect(game.fullMoveNumber).toBe(1);
      expect(game.moveCount).toBe(1);

      // Black moves
      const e5 = Move.normal(Piece.blackPawn(), Position.fromAlgebraic('e7'), Position.fromAlgebraic('e5'));
      game = game.applyMove(e5);
      expect(game.fullMoveNumber).toBe(2);
      expect(game.moveCount).toBe(2);
    });

    it('should reset half-move clock on pawn move', () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 5 1';
      const game = Game.fromFen(fen);
      const move = Move.normal(Piece.whitePawn(), Position.fromAlgebraic('e2'), Position.fromAlgebraic('e4'));

      const newGame = game.applyMove(move);
      expect(newGame.halfMoveClock).toBe(0);
    });

    it('should reset half-move clock on capture', () => {
      const fen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 5 2';
      const game = Game.fromFen(fen);
      const move = Move.capture(
        Piece.whitePawn(),
        Position.fromAlgebraic('e4'),
        Position.fromAlgebraic('d5'),
        Piece.blackPawn()
      );

      const newGame = game.applyMove(move);
      expect(newGame.halfMoveClock).toBe(0);
    });

    it('should increment half-move clock on non-pawn, non-capture move', () => {
      const game = Game.newGame();
      const move = Move.normal(
        Piece.whiteKnight(),
        Position.fromAlgebraic('g1'),
        Position.fromAlgebraic('f3')
      );

      const newGame = game.applyMove(move);
      expect(newGame.halfMoveClock).toBe(1);
    });
  });

  describe('castling rights', () => {
    it('should lose kingside castling when king moves', () => {
      const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
      const game = Game.fromFen(fen);
      const move = Move.normal(
        Piece.whiteKing(),
        Position.fromAlgebraic('e1'),
        Position.fromAlgebraic('f1')
      );

      const newGame = game.applyMove(move);
      expect(newGame.canCastleKingside(Color.White)).toBe(false);
      expect(newGame.canCastleQueenside(Color.White)).toBe(false);
    });

    it('should lose kingside castling when h-rook moves', () => {
      const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
      const game = Game.fromFen(fen);
      const move = Move.normal(
        Piece.whiteRook(),
        Position.fromAlgebraic('h1'),
        Position.fromAlgebraic('g1')
      );

      const newGame = game.applyMove(move);
      expect(newGame.canCastleKingside(Color.White)).toBe(false);
      expect(newGame.canCastleQueenside(Color.White)).toBe(true);
    });

    it('should lose queenside castling when a-rook moves', () => {
      const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
      const game = Game.fromFen(fen);
      const move = Move.normal(
        Piece.whiteRook(),
        Position.fromAlgebraic('a1'),
        Position.fromAlgebraic('b1')
      );

      const newGame = game.applyMove(move);
      expect(newGame.canCastleKingside(Color.White)).toBe(true);
      expect(newGame.canCastleQueenside(Color.White)).toBe(false);
    });

    it('should execute kingside castle correctly', () => {
      const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
      const game = Game.fromFen(fen);
      const move = Move.kingsideCastle(
        Piece.whiteKing(),
        Position.fromAlgebraic('e1'),
        Position.fromAlgebraic('g1')
      );

      const newGame = game.applyMove(move);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('g1'))?.isKing()).toBe(true);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('f1'))?.isRook()).toBe(true);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e1'))).toBeNull();
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('h1'))).toBeNull();
    });

    it('should execute queenside castle correctly', () => {
      const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
      const game = Game.fromFen(fen);
      const move = Move.queensideCastle(
        Piece.whiteKing(),
        Position.fromAlgebraic('e1'),
        Position.fromAlgebraic('c1')
      );

      const newGame = game.applyMove(move);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('c1'))?.isKing()).toBe(true);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('d1'))?.isRook()).toBe(true);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e1'))).toBeNull();
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('a1'))).toBeNull();
    });
  });

  describe('special moves', () => {
    it('should execute en passant correctly', () => {
      const fen = 'rnbqkbnr/pppp1ppp/8/4pP2/8/8/PPPPP1PP/RNBQKBNR w KQkq e6 0 3';
      const game = Game.fromFen(fen);
      const move = Move.enPassant(
        Piece.whitePawn(),
        Position.fromAlgebraic('f5'),
        Position.fromAlgebraic('e6'),
        Piece.blackPawn()
      );

      const newGame = game.applyMove(move);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e6'))?.equals(Piece.whitePawn())).toBe(true);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e5'))).toBeNull(); // Captured pawn removed
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('f5'))).toBeNull();
    });

    it('should execute promotion correctly', () => {
      const fen = '8/4P3/8/8/8/8/8/4K2k w - - 0 1';
      const game = Game.fromFen(fen);
      const move = Move.promotion(
        Piece.whitePawn(),
        Position.fromAlgebraic('e7'),
        Position.fromAlgebraic('e8'),
        PieceType.Queen
      );

      const newGame = game.applyMove(move);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e8'))?.equals(Piece.whiteQueen())).toBe(true);
      expect(newGame.board.getPieceAt(Position.fromAlgebraic('e7'))).toBeNull();
    });
  });

  describe('game status', () => {
    it('should be in progress initially', () => {
      const game = Game.newGame();
      expect(game.status).toBe(GameStatus.InProgress);
    });

    it('should allow setting checkmate status', () => {
      const game = Game.newGame();
      const checkmatedGame = game.setStatus(GameStatus.WhiteWins);
      expect(checkmatedGame.status).toBe(GameStatus.WhiteWins);
    });

    it('should have draw statuses', () => {
      expect(GameStatus.Draw).toBeDefined();
      expect(GameStatus.Stalemate).toBeDefined();
    });
  });

  describe('move history', () => {
    it('should track moves', () => {
      let game = Game.newGame();
      const e4 = Move.normal(Piece.whitePawn(), Position.fromAlgebraic('e2'), Position.fromAlgebraic('e4'));
      game = game.applyMove(e4);

      expect(game.moveHistory.length).toBe(1);
      expect(game.moveHistory[0]?.equals(e4)).toBe(true);
    });

    it('should track multiple moves', () => {
      let game = Game.newGame();
      const e4 = Move.normal(Piece.whitePawn(), Position.fromAlgebraic('e2'), Position.fromAlgebraic('e4'));
      const e5 = Move.normal(Piece.blackPawn(), Position.fromAlgebraic('e7'), Position.fromAlgebraic('e5'));

      game = game.applyMove(e4);
      game = game.applyMove(e5);

      expect(game.moveHistory.length).toBe(2);
    });
  });
});
