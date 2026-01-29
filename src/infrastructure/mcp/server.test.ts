import { describe, it, expect, beforeEach } from 'vitest';
import { createChessServer } from './server.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

describe('Chess MCP Server', () => {
  let client: Client;

  beforeEach(async () => {
    const server = createChessServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    client = new Client({ name: 'test-client', version: '1.0.0' }, { capabilities: {} });

    await Promise.all([
      client.connect(clientTransport),
      server.connect(serverTransport),
    ]);
  });

  describe('tools/list', () => {
    it('should list all chess tools', async () => {
      const result = await client.listTools();

      expect(result.tools.length).toBeGreaterThan(0);
      expect(result.tools.some(t => t.name === 'start_game')).toBe(true);
      expect(result.tools.some(t => t.name === 'make_move')).toBe(true);
      expect(result.tools.some(t => t.name === 'get_legal_moves')).toBe(true);
    });
  });

  describe('start_game', () => {
    it('should start a new game', async () => {
      const result = await client.callTool({ name: 'start_game', arguments: {} });

      expect(result.content).toBeDefined();
      expect(result.structuredContent).toBeDefined();
      const content = result.structuredContent as Record<string, unknown>;
      expect(content['turn']).toBe('white');
      expect(content['status']).toBe('in-progress');
    });

    it('should start from custom FEN', async () => {
      const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
      const result = await client.callTool({
        name: 'start_game',
        arguments: { fen },
      });

      const content = result.structuredContent as Record<string, unknown>;
      expect(content['turn']).toBe('black');
    });
  });

  describe('make_move', () => {
    it('should make a valid move', async () => {
      await client.callTool({ name: 'start_game', arguments: {} });
      const result = await client.callTool({
        name: 'make_move',
        arguments: { move: 'e4' },
      });

      const content = result.structuredContent as Record<string, unknown>;
      expect(content['move']).toBe('e4');
      expect(content['turn']).toBe('black');
    });

    it('should reject invalid move', async () => {
      await client.callTool({ name: 'start_game', arguments: {} });
      const result = await client.callTool({
        name: 'make_move',
        arguments: { move: 'e5' },
      });

      expect(result.isError).toBe(true);
    });
  });

  describe('get_legal_moves', () => {
    it('should return all legal moves', async () => {
      await client.callTool({ name: 'start_game', arguments: {} });
      const result = await client.callTool({
        name: 'get_legal_moves',
        arguments: {},
      });

      const content = result.structuredContent as Record<string, unknown>;
      expect(content['count']).toBe(20);
    });

    it('should return moves from specific square', async () => {
      await client.callTool({ name: 'start_game', arguments: {} });
      const result = await client.callTool({
        name: 'get_legal_moves',
        arguments: { square: 'e2' },
      });

      const content = result.structuredContent as Record<string, unknown>;
      expect(content['count']).toBe(2);
    });
  });

  describe('resources', () => {
    it('should list chess board widget', async () => {
      const result = await client.listResources();

      expect(result.resources.some(r => r.uri === 'ui://widget/chess-board.html')).toBe(true);
    });

    it('should read chess board widget', async () => {
      const result = await client.readResource({ uri: 'ui://widget/chess-board.html' });

      expect(result.contents[0]?.text).toContain('<!DOCTYPE html>');
    });
  });
});
