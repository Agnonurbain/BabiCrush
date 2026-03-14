import { IObstacle } from '../types/ObstacleType';
import { Board } from './Board';

export class IceObstacle implements IObstacle {
    public id = 'ICE';
    public gridX: number;
    public gridY: number;
    public hp: number;
    public sprite?: Phaser.GameObjects.Sprite;

    constructor(gridX: number, gridY: number, hp: number = 1) {
        this.gridX = gridX;
        this.gridY = gridY;
        this.hp = hp;
    }

    isPassable(): boolean {
        return true; // Pieces can be swapped and fall through ice (like jelly)
    }

    isDestructible(): boolean {
        return true;
    }

    onHit(damage: number, board: Board): void {
        this.hp -= damage;
        if (this.hp <= 0) {
            this.destroy();
            board.setObstacle(this.gridX, this.gridY, null);
        } else {
            // Update sprite to show damage (e.g., crack)
            if (this.sprite) {
                this.sprite.setAlpha(0.5);
            }
        }
    }

    onTurnEnd(board: Board): void {
        // Do nothing
    }

    onAdjacentMatch(board: Board): void {
        this.onHit(1, board);
    }

    destroy(): void {
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = undefined;
        }
    }
}

