import { Board } from '../core/Board';

export interface IObstacle {
    id: string;
    gridX: number;
    gridY: number;
    hp: number;
    sprite?: Phaser.GameObjects.Sprite;
    
    isPassable(): boolean;
    isDestructible(): boolean;
    onHit(damage: number, board: Board): void;
    onTurnEnd(board: Board): void;
    onAdjacentMatch(board: Board): void;
    destroy(): void;
}
