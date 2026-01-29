import { describe, it, expect } from 'vitest';
import { Move, MoveType } from './move.js';
import { Position } from '../value-objects/position.js';
import { Piece } from './piece.js';
import { PieceType } from '../value-objects/piece-type.js';

describe('Move', () => {
  describe('creation', () => {
    it('should create a normal move', () => {
      const from = Position.fromAlgebraic('e2');
      const to = Position.fromAlgebraic('e4');
      const piece = Piece.whitePawn();
      const move = Move.normal(piece, from, to);

      expect(move.from).toBe(from);
      expect(move.to).toBe(to);
      expect(move.piece).toBe(piece);
      expect(move.type).toBe(MoveType.Normal);
    });

    it('should create a capture move', () => {
      const from = Position.fromAlgebraic('e4');
      const to = Position.fromAlgebraic('d5');
      const piece = Piece.whitePawn();
      const captured = Piece.blackPawn();
      const move = Move.capture(piece, from, to, captured);

      expect(move.type).toBe(MoveType.Capture);
      expect(move.capturedPiece).toBe(captured);
    });

    it('should create a pawn promotion move', () => {
      const from = Position.fromAlgebraic('e7');
      const to = Position.fromAlgebraic('e8');
      const piece = Piece.whitePawn();
      const move = Move.promotion(piece, from, to, PieceType.Queen);

      expect(move.type).toBe(MoveType.Promotion);
      expect(move.promotionPiece).toBe(PieceType.Queen);
    });

    it('should create a promotion capture move', () => {
      const from = Position.fromAlgebraic('e7');
      const to = Position.fromAlgebraic('d8');
      const piece = Piece.whitePawn();
      const captured = Piece.blackRook();
      const move = Move.promotionCapture(piece, from, to, PieceType.Queen, captured);

      expect(move.type).toBe(MoveType.PromotionCapture);
      expect(move.promotionPiece).toBe(PieceType.Queen);
      expect(move.capturedPiece).toBe(captured);
    });

    it('should create a kingside castle move', () => {
      const from = Position.fromAlgebraic('e1');
      const to = Position.fromAlgebraic('g1');
      const piece = Piece.whiteKing();
      const move = Move.kingsideCastle(piece, from, to);

      expect(move.type).toBe(MoveType.KingsideCastle);
    });

    it('should create a queenside castle move', () => {
      const from = Position.fromAlgebraic('e1');
      const to = Position.fromAlgebraic('c1');
      const piece = Piece.whiteKing();
      const move = Move.queensideCastle(piece, from, to);

      expect(move.type).toBe(MoveType.QueensideCastle);
    });

    it('should create an en passant move', () => {
      const from = Position.fromAlgebraic('e5');
      const to = Position.fromAlgebraic('d6');
      const piece = Piece.whitePawn();
      const captured = Piece.blackPawn();
      const move = Move.enPassant(piece, from, to, captured);

      expect(move.type).toBe(MoveType.EnPassant);
      expect(move.capturedPiece).toBe(captured);
    });
  });

  describe('UCI notation', () => {
    it('should convert normal move to UCI', () => {
      const move = Move.normal(
        Piece.whitePawn(),
        Position.fromAlgebraic('e2'),
        Position.fromAlgebraic('e4')
      );
      expect(move.toUci()).toBe('e2e4');
    });

    it('should convert promotion to UCI with promotion piece', () => {
      const move = Move.promotion(
        Piece.whitePawn(),
        Position.fromAlgebraic('e7'),
        Position.fromAlgebraic('e8'),
        PieceType.Queen
      );
      expect(move.toUci()).toBe('e7e8q');
    });

    it('should parse UCI notation', () => {
      const move = Move.fromUci('e2e4', Piece.whitePawn());
      expect(move.from.toAlgebraic()).toBe('e2');
      expect(move.to.toAlgebraic()).toBe('e4');
    });

    it('should parse UCI promotion notation', () => {
      const move = Move.fromUci('e7e8q', Piece.whitePawn());
      expect(move.promotionPiece).toBe(PieceType.Queen);
    });
  });

  describe('algebraic notation', () => {
    it('should generate pawn moves without piece symbol', () => {
      const move = Move.normal(
        Piece.whitePawn(),
        Position.fromAlgebraic('e2'),
        Position.fromAlgebraic('e4')
      );
      expect(move.toAlgebraic()).toBe('e4');
    });

    it('should generate piece moves with symbol', () => {
      const move = Move.normal(
        Piece.whiteKnight(),
        Position.fromAlgebraic('g1'),
        Position.fromAlgebraic('f3')
      );
      expect(move.toAlgebraic()).toBe('Nf3');
    });

    it('should add x for captures', () => {
      const move = Move.capture(
        Piece.whitePawn(),
        Position.fromAlgebraic('e4'),
        Position.fromAlgebraic('d5'),
        Piece.blackPawn()
      );
      expect(move.toAlgebraic()).toBe('exd5');
    });

    it('should show castling notation', () => {
      const kingsideCastle = Move.kingsideCastle(
        Piece.whiteKing(),
        Position.fromAlgebraic('e1'),
        Position.fromAlgebraic('g1')
      );
      expect(kingsideCastle.toAlgebraic()).toBe('O-O');

      const queensideCastle = Move.queensideCastle(
        Piece.whiteKing(),
        Position.fromAlgebraic('e1'),
        Position.fromAlgebraic('c1')
      );
      expect(queensideCastle.toAlgebraic()).toBe('O-O-O');
    });

    it('should show promotion', () => {
      const move = Move.promotion(
        Piece.whitePawn(),
        Position.fromAlgebraic('e7'),
        Position.fromAlgebraic('e8'),
        PieceType.Queen
      );
      expect(move.toAlgebraic()).toBe('e8=Q');
    });
  });

  describe('queries', () => {
    it('should identify capture moves', () => {
      const capture = Move.capture(
        Piece.whitePawn(),
        Position.fromAlgebraic('e4'),
        Position.fromAlgebraic('d5'),
        Piece.blackPawn()
      );
      expect(capture.isCapture()).toBe(true);
    });

    it('should identify castling moves', () => {
      const castle = Move.kingsideCastle(
        Piece.whiteKing(),
        Position.fromAlgebraic('e1'),
        Position.fromAlgebraic('g1')
      );
      expect(castle.isCastle()).toBe(true);
    });

    it('should identify promotion moves', () => {
      const promo = Move.promotion(
        Piece.whitePawn(),
        Position.fromAlgebraic('e7'),
        Position.fromAlgebraic('e8'),
        PieceType.Queen
      );
      expect(promo.isPromotion()).toBe(true);
    });
  });
});
