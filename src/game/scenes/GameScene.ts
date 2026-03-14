import Phaser from 'phaser';
import { Board } from '../core/Board';
import { SwapHandler } from '../core/SwapHandler';
import { CascadeManager } from '../core/CascadeManager';
import { ScoreManager } from '../core/ScoreManager';
import { GridConfig } from '../config/GridConfig';
import { PieceRegistry } from '../config/PieceRegistry';
import { Piece } from '../core/Piece';
import { IceObstacle } from '../core/IceObstacle';
import { RockObstacle } from '../core/RockObstacle';
import { EventBus, EVENTS } from '../../shared/EventBus';

export class GameScene extends Phaser.Scene {
    private board!: Board;
    private swapHandler!: SwapHandler;
    private cascadeManager!: CascadeManager;
    private scoreManager!: ScoreManager;
    
    private selectedPiece: Piece | null = null;
    private isInputLocked: boolean = false;
    private isGameOver: boolean = false;

    constructor() {
        super('GameScene');
    }

    create() {
        // Setup background
        const bg = this.add.image(this.cameras.main.centerX, this.cameras.main.centerY, 'bg_plateau');
        bg.setDisplaySize(this.cameras.main.width, this.cameras.main.height);
        bg.setAlpha(0.8);

        // Calculate dynamic grid offset to center it
        const gridWidth = GridConfig.cols * GridConfig.cellSize;
        const gridHeight = GridConfig.rows * GridConfig.cellSize;
        GridConfig.offsetX = (this.cameras.main.width - gridWidth) / 2;
        GridConfig.offsetY = (this.cameras.main.height - gridHeight) / 2 + 50; // slightly lower for UI

        // Draw grid background
        const graphics = this.add.graphics();
        graphics.fillStyle(0x000000, 0.3);
        graphics.fillRoundedRect(GridConfig.offsetX - 10, GridConfig.offsetY - 10, gridWidth + 20, gridHeight + 20, 16);

        // Initialize core logic
        this.board = new Board();
        
        // Add some test obstacles BEFORE initializing pieces
        this.board.setObstacle(2, 2, new IceObstacle(2, 2, 1));
        this.board.setObstacle(3, 3, new IceObstacle(3, 3, 2)); // 2 hits
        this.board.setObstacle(4, 4, new IceObstacle(4, 4, 1));
        
        this.board.setObstacle(5, 5, new RockObstacle(5, 5, 1));
        this.board.setObstacle(6, 5, new RockObstacle(6, 5, 2));

        this.board.initialize();
        
        this.scoreManager = new ScoreManager();
        this.scoreManager.reset();

        this.swapHandler = new SwapHandler(this.board, this);
        this.cascadeManager = new CascadeManager(this.board, this, this.scoreManager);

        this.renderBoard();

        // Setup input
        this.input.on('pointerdown', this.handlePointerDown, this);
        this.input.on('pointerup', this.handlePointerUp, this);

        // Listen for game end events
        EventBus.on(EVENTS.LEVEL_COMPLETE, this.handleGameEnd, this);
        EventBus.on(EVENTS.GAME_OVER, this.handleGameEnd, this);
    }

    private handleGameEnd() {
        this.isGameOver = true;
        this.isInputLocked = true;
    }

    private renderBoard() {
        for (let y = 0; y < this.board.rows; y++) {
            for (let x = 0; x < this.board.cols; x++) {
                const px = GridConfig.offsetX + x * GridConfig.cellSize + GridConfig.cellSize / 2;
                const py = GridConfig.offsetY + y * GridConfig.cellSize + GridConfig.cellSize / 2;
                
                const piece = this.board.getPiece(x, y);
                if (piece) {
                    const def = PieceRegistry[piece.id];
                    const sprite = this.add.sprite(px, py, def.textureKey);
                    sprite.setDisplaySize(GridConfig.cellSize * 0.8, GridConfig.cellSize * 0.8);
                    sprite.setInteractive();
                    piece.setSprite(sprite);
                }

                const obs = this.board.getObstacle(x, y);
                if (obs) {
                    // For now, use a simple graphics overlay for obstacles
                    const graphics = this.add.graphics();
                    if (obs.id === 'ICE') {
                        graphics.fillStyle(0x00ffff, 0.4);
                        graphics.fillRoundedRect(px - GridConfig.cellSize/2 + 5, py - GridConfig.cellSize/2 + 5, GridConfig.cellSize - 10, GridConfig.cellSize - 10, 8);
                    } else if (obs.id === 'ROCK') {
                        graphics.fillStyle(0x888888, 1);
                        graphics.fillRoundedRect(px - GridConfig.cellSize/2 + 5, py - GridConfig.cellSize/2 + 5, GridConfig.cellSize - 10, GridConfig.cellSize - 10, 8);
                    }
                    
                    // We can generate a texture from this graphics to use as a sprite
                    graphics.generateTexture(`obs_${obs.id}_${x}_${y}`, GridConfig.cellSize, GridConfig.cellSize);
                    graphics.destroy();
                    
                    const sprite = this.add.sprite(px, py, `obs_${obs.id}_${x}_${y}`);
                    obs.sprite = sprite;
                }
            }
        }
    }

    private handlePointerDown(pointer: Phaser.Input.Pointer) {
        if (this.isInputLocked || this.isGameOver || !this.swapHandler.canSwap()) return;

        const gridX = Math.floor((pointer.x - GridConfig.offsetX) / GridConfig.cellSize);
        const gridY = Math.floor((pointer.y - GridConfig.offsetY) / GridConfig.cellSize);

        const piece = this.board.getPiece(gridX, gridY);
        if (piece && !piece.isMoving) {
            this.selectedPiece = piece;
            // Highlight selected piece
            if (piece.sprite) {
                piece.sprite.setTint(0xdddddd);
                this.tweens.add({
                    targets: piece.sprite,
                    scaleX: 0.9,
                    scaleY: 0.9,
                    duration: 100
                });
            }
        }
    }

    private handlePointerUp(pointer: Phaser.Input.Pointer) {
        if (!this.selectedPiece || this.isInputLocked || this.isGameOver) return;

        // Reset highlight
        if (this.selectedPiece.sprite) {
            this.selectedPiece.sprite.clearTint();
            this.tweens.add({
                targets: this.selectedPiece.sprite,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        }

        const dx = pointer.x - pointer.downX;
        const dy = pointer.y - pointer.downY;
        
        // Minimum swipe distance
        if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
            this.selectedPiece = null;
            return;
        }

        let targetX = this.selectedPiece.gridX;
        let targetY = this.selectedPiece.gridY;

        if (Math.abs(dx) > Math.abs(dy)) {
            // Horizontal swipe
            targetX += dx > 0 ? 1 : -1;
        } else {
            // Vertical swipe
            targetY += dy > 0 ? 1 : -1;
        }

        const targetPiece = this.board.getPiece(targetX, targetY);
        
        if (targetPiece && !targetPiece.isMoving) {
            this.isInputLocked = true;
            this.swapHandler.trySwap(this.selectedPiece, targetPiece, (matched) => {
                if (matched) {
                    this.cascadeManager.startCascade(() => {
                        if (!this.isGameOver) {
                            this.isInputLocked = false;
                        }
                    });
                } else {
                    if (!this.isGameOver) {
                        this.isInputLocked = false;
                    }
                }
            });
        }

        this.selectedPiece = null;
    }

    destroy() {
        EventBus.off(EVENTS.LEVEL_COMPLETE, this.handleGameEnd, this);
        EventBus.off(EVENTS.GAME_OVER, this.handleGameEnd, this);
    }
}




