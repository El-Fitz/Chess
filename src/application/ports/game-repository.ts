import { Game } from '../../domain/index.js';

/**
 * Port (interface) for game persistence.
 * In a stateless architecture, this can be implemented as in-memory storage
 * or by serializing game state to the conversation context.
 */
export interface GameRepository {
  save(gameId: string, game: Game): void;
  find(gameId: string): Game | null;
  delete(gameId: string): void;
}
