import { IObstacle } from '../types/ObstacleType';
import { Board } from './Board';

export class RockObstacle implements IObstacle {
    public id = 'ROCK';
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
        return false; // Pieces cannot fall through or be swapped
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
            if (this.sprite) {
                this.sprite.setAlpha(0.5); // Or change texture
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
