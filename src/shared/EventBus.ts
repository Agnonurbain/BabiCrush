import Phaser from 'phaser';

// Global Event Bus for Phaser <-> React communication
export const EventBus = new Phaser.Events.EventEmitter();

export const EVENTS = {
    SCORE_UPDATED: 'score_updated',
    MOVES_UPDATED: 'moves_updated',
    LEVEL_COMPLETE: 'level_complete',
    GAME_OVER: 'game_over',
    PIECE_SWAPPED: 'piece_swapped',
    MATCH_FOUND: 'match_found',
};
