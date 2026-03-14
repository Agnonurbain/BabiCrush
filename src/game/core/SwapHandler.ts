import { Board } from './Board';
import { Piece } from './Piece';
import { MatchFinder } from './MatchFinder';
import { GridConfig } from '../config/GridConfig';
import { EventBus, EVENTS } from '../../shared/EventBus';

export class SwapHandler {
    private board: Board;
    private scene: Phaser.Scene;
    private isAnimating: boolean = false;
    private moves: number = 30; // Initialize moves here or get from a GameState manager

    constructor(board: Board, scene: Phaser.Scene) {
        this.board = board;
        this.scene = scene;
    }

    public canSwap(): boolean {
        return !this.isAnimating && this.moves > 0;
    }

    public trySwap(p1: Piece, p2: Piece, onComplete: (matched: boolean) => void) {
        if (this.isAnimating || this.moves <= 0) return;
        
        // Check adjacency
        const dx = Math.abs(p1.gridX - p2.gridX);
        const dy = Math.abs(p1.gridY - p2.gridY);
        if (dx + dy !== 1) return; // Must be adjacent horizontally or vertically

        // Check obstacles
        const obs1 = this.board.getObstacle(p1.gridX, p1.gridY);
        const obs2 = this.board.getObstacle(p2.gridX, p2.gridY);
        if ((obs1 && !obs1.isPassable()) || (obs2 && !obs2.isPassable())) {
            return; // Cannot swap
        }

        this.isAnimating = true;

        // Logical swap
        this.board.swapPieces(p1, p2);
        p1.swappedWith = p2;
        p2.swappedWith = p1;

        // Check for matches
        const matches = MatchFinder.findMatches(this.board);
        
        // If one of the pieces is a booster, it's a valid move even without a match
        const isBoosterSwap = !!p1.boosterId || !!p2.boosterId;
        const hasMatch = matches.length > 0 || isBoosterSwap;

        if (isBoosterSwap && matches.length === 0) {
            // Manually mark the booster(s) as matched so CascadeManager will process them
            if (p1.boosterId) p1.isMatched = true;
            if (p2.boosterId) p2.isMatched = true;
        }

        // Animate swap
        this.animateSwap(p1, p2, () => {
            if (!hasMatch) {
                // Swap back logically
                this.board.swapPieces(p1, p2);
                p1.swappedWith = undefined;
                p2.swappedWith = undefined;
                // Animate swap back
                this.animateSwap(p1, p2, () => {
                    this.isAnimating = false;
                    onComplete(false);
                });
            } else {
                this.isAnimating = false;
                this.moves--;
                EventBus.emit(EVENTS.MOVES_UPDATED, this.moves);
                if (this.moves <= 0) {
                    EventBus.emit(EVENTS.GAME_OVER);
                }
                onComplete(true);
            }
        });
    }

    private animateSwap(p1: Piece, p2: Piece, callback: () => void) {
        if (!p1.sprite || !p2.sprite) {
            callback();
            return;
        }

        const p1TargetX = GridConfig.offsetX + p1.gridX * GridConfig.cellSize + GridConfig.cellSize / 2;
        const p1TargetY = GridConfig.offsetY + p1.gridY * GridConfig.cellSize + GridConfig.cellSize / 2;
        
        const p2TargetX = GridConfig.offsetX + p2.gridX * GridConfig.cellSize + GridConfig.cellSize / 2;
        const p2TargetY = GridConfig.offsetY + p2.gridY * GridConfig.cellSize + GridConfig.cellSize / 2;

        p1.isMoving = true;
        p2.isMoving = true;

        this.scene.tweens.add({
            targets: p1.sprite,
            x: p1TargetX,
            y: p1TargetY,
            duration: GridConfig.swapSpeed,
            ease: 'Power2'
        });

        this.scene.tweens.add({
            targets: p2.sprite,
            x: p2TargetX,
            y: p2TargetY,
            duration: GridConfig.swapSpeed,
            ease: 'Power2',
            onComplete: () => {
                p1.isMoving = false;
                p2.isMoving = false;
                callback();
            }
        });
    }
}





