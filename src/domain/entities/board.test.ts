import { describe, it, expect } from 'vitest';
import { Board } from './board.js';
import { Position } from '../value-objects/position.js';
import { Piece } from './piece.js';
import { Color } from '../value-objects/color.js';

describe('Board', () => {
  describe('creation', () => {
    it('should create an empty board', () => {
      const board = Board.empty();
      expect(board.getPieceAt(Position.fromAlgebraic('e4'))).toBeNull();
    });

    it('should create initial position', () => {
      const board = Board.initial();

      // White pieces
      expect(board.getPieceAt(Position.fromAlgebraic('e1'))?.equals(Piece.whiteKing())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('d1'))?.equals(Piece.whiteQueen())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('a1'))?.equals(Piece.whiteRook())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('h1'))?.equals(Piece.whiteRook())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('b1'))?.equals(Piece.whiteKnight())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('g1'))?.equals(Piece.whiteKnight())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('c1'))?.equals(Piece.whiteBishop())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('f1'))?.equals(Piece.whiteBishop())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('e2'))?.equals(Piece.whitePawn())).toBe(true);

      // Black pieces
      expect(board.getPieceAt(Position.fromAlgebraic('e8'))?.equals(Piece.blackKing())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('d8'))?.equals(Piece.blackQueen())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('a8'))?.equals(Piece.blackRook())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('e7'))?.equals(Piece.blackPawn())).toBe(true);

      // Empty squares
      expect(board.getPieceAt(Position.fromAlgebraic('e4'))).toBeNull();
    });
  });

  describe('FEN parsing', () => {
    it('should parse initial position FEN', () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
      const board = Board.fromFen(fen);

      expect(board.getPieceAt(Position.fromAlgebraic('e1'))?.equals(Piece.whiteKing())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('e8'))?.equals(Piece.blackKing())).toBe(true);
    });

    it('should parse position after 1. e4', () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';
      const board = Board.fromFen(fen);

      expect(board.getPieceAt(Position.fromAlgebraic('e4'))?.equals(Piece.whitePawn())).toBe(true);
      expect(board.getPieceAt(Position.fromAlgebraic('e2'))).toBeNull();
    });

    it('should convert to FEN', () => {
      const board = Board.initial();
      expect(board.toFen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
    });

    it('should round-trip FEN correctly', () => {
      const positions = [
        'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
        'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR',
        'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R',
        '8/8/8/8/8/8/8/8',
      ];

      for (const fen of positions) {
        const board = Board.fromFen(fen);
        expect(board.toFen()).toBe(fen);
      }
    });
  });

  describe('piece manipulation', () => {
    it('should set a piece on the board', () => {
      const board = Board.empty();
      const pos = Position.fromAlgebraic('e4');
      const newBoard = board.setPiece(pos, Piece.whiteKnight());

      expect(newBoard.getPieceAt(pos)?.equals(Piece.whiteKnight())).toBe(true);
      // Original board unchanged (immutability)
      expect(board.getPieceAt(pos)).toBeNull();
    });

    it('should remove a piece from the board', () => {
      const board = Board.initial();
      const pos = Position.fromAlgebraic('e2');
      const newBoard = board.removePiece(pos);

      expect(newBoard.getPieceAt(pos)).toBeNull();
      // Original board unchanged
      expect(board.getPieceAt(pos)?.equals(Piece.whitePawn())).toBe(true);
    });

    it('should move a piece', () => {
      const board = Board.initial();
      const from = Position.fromAlgebraic('e2');
      const to = Position.fromAlgebraic('e4');
      const newBoard = board.movePiece(from, to);

      expect(newBoard.getPieceAt(from)).toBeNull();
      expect(newBoard.getPieceAt(to)?.equals(Piece.whitePawn())).toBe(true);
    });
  });

  describe('piece queries', () => {
    it('should find king position', () => {
      const board = Board.initial();

      const whiteKingPos = board.findKing(Color.White);
      expect(whiteKingPos?.toAlgebraic()).toBe('e1');

      const blackKingPos = board.findKing(Color.Black);
      expect(blackKingPos?.toAlgebraic()).toBe('e8');
    });

    it('should get all pieces of a color', () => {
      const board = Board.initial();

      const whitePieces = board.getPiecesOfColor(Color.White);
      expect(whitePieces.length).toBe(16);

      const blackPieces = board.getPiecesOfColor(Color.Black);
      expect(blackPieces.length).toBe(16);
    });

    it('should check if square is empty', () => {
      const board = Board.initial();

      expect(board.isEmpty(Position.fromAlgebraic('e4'))).toBe(true);
      expect(board.isEmpty(Position.fromAlgebraic('e2'))).toBe(false);
    });

    it('should check if square is occupied', () => {
      const board = Board.initial();

      expect(board.isOccupied(Position.fromAlgebraic('e2'))).toBe(true);
      expect(board.isOccupied(Position.fromAlgebraic('e4'))).toBe(false);
    });

    it('should check if square has enemy piece', () => {
      const board = Board.initial();

      expect(board.hasEnemyPiece(Position.fromAlgebraic('e7'), Color.White)).toBe(true);
      expect(board.hasEnemyPiece(Position.fromAlgebraic('e2'), Color.White)).toBe(false);
      expect(board.hasEnemyPiece(Position.fromAlgebraic('e4'), Color.White)).toBe(false);
    });
  });

  describe('ASCII representation', () => {
    it('should generate ASCII board', () => {
      const board = Board.initial();
      const ascii = board.toAscii();

      expect(ascii).toContain('│r│n│b│q│k│b│n│r│');
      expect(ascii).toContain('│p│p│p│p│p│p│p│p│');
      expect(ascii).toContain('│P│P│P│P│P│P│P│P│');
      expect(ascii).toContain('│R│N│B│Q│K│B│N│R│');
    });
  });

  describe('material count', () => {
    it('should count material for initial position', () => {
      const board = Board.initial();

      // Each side has: 1 Queen (9) + 2 Rooks (10) + 2 Bishops (6) + 2 Knights (6) + 8 Pawns (8) = 39
      expect(board.getMaterialCount(Color.White)).toBe(39);
      expect(board.getMaterialCount(Color.Black)).toBe(39);
    });
  });
});
