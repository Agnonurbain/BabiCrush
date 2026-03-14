import Phaser from 'phaser';

export class Piece {
    public id: string;
    public gridX: number;
    public gridY: number;
    public sprite: Phaser.GameObjects.Sprite | null = null;
    public isMatched: boolean = false;
    public isMoving: boolean = false;
    public boosterId?: string; // If this piece is a booster
    public swappedWith?: Piece; // Keep track of the piece it was swapped with

    constructor(id: string, gridX: number, gridY: number, boosterId?: string) {
        this.id = id;
        this.gridX = gridX;
        this.gridY = gridY;
        this.boosterId = boosterId;
    }

    public setSprite(sprite: Phaser.GameObjects.Sprite) {
        this.sprite = sprite;
    }

    public destroy() {
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }
}


