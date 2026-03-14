import { Board } from './Board';
import { MatchFinder, MatchResult } from './MatchFinder';
import { GridConfig } from '../config/GridConfig';
import { PieceRegistry } from '../config/PieceRegistry';
import { ScoreManager } from './ScoreManager';
import { BoosterRegistry } from './BoosterFactory';
import { Piece } from './Piece';

export class CascadeManager {
    private board: Board;
    private scene: Phaser.Scene;
    private scoreManager: ScoreManager;
    private isCascading: boolean = false;

    constructor(board: Board, scene: Phaser.Scene, scoreManager: ScoreManager) {
        this.board = board;
        this.scene = scene;
        this.scoreManager = scoreManager;
    }

    public startCascade(onComplete: () => void) {
        if (this.isCascading) return;
        this.isCascading = true;
        this.scoreManager.resetCascade();
        this.processMatches(onComplete);
    }

    private processMatches(onComplete: () => void) {
        let matches = MatchFinder.findMatches(this.board);
        
        // Check if there are any manually matched pieces (e.g., boosters swapped)
        let hasManuallyMatched = false;
        for (let y = 0; y < this.board.rows; y++) {
            for (let x = 0; x < this.board.cols; x++) {
                const p = this.board.getPiece(x, y);
                if (p && p.isMatched) {
                    hasManuallyMatched = true;
                    break;
                }
            }
            if (hasManuallyMatched) break;
        }

        if (matches.length === 0 && !hasManuallyMatched) {
            this.isCascading = false;
            onComplete();
            return;
        }

        this.scoreManager.incrementCascade();
        const cascadeCount = this.scoreManager.getCascadeCount();
        if (cascadeCount > 1) {
            this.showComboText(cascadeCount);
        }
        
        const piecesToDestroy = new Set<Piece>();
        const newBoosters: { x: number, y: number, id: string, boosterId: string }[] = [];

        matches.forEach(match => {
            const pointsEarned = this.scoreManager.calculateAndAddScore(10, match.pieces.length);
            match.pieces.forEach(p => piecesToDestroy.add(p));

            // Determine spawn location (center or first piece)
            const spawnPos = match.center || { x: match.pieces[0].gridX, y: match.pieces[0].gridY };
            
            // Show floating score text
            this.showFloatingScore(pointsEarned, spawnPos.x, spawnPos.y);

            // Determine if we should spawn a booster
            let spawnBoosterId: string | null = null;
            if (match.type === '5') spawnBoosterId = 'WAX_DORE';
            else if (match.type === 'L' || match.type === 'T' || match.type === 'CROSS') spawnBoosterId = 'MORTIER';
            else if (match.type === '4') spawnBoosterId = 'PIMENT_ROUGE';

            if (spawnBoosterId) {
                // We use the id of the matched pieces for the booster (except WaxDore which is generic)
                const pieceId = spawnBoosterId === 'WAX_DORE' ? 'piece_wax' : match.pieces[0].id;
                newBoosters.push({ x: spawnPos.x, y: spawnPos.y, id: pieceId, boosterId: spawnBoosterId });
            }
        });

        // Add manually matched pieces
        for (let y = 0; y < this.board.rows; y++) {
            for (let x = 0; x < this.board.cols; x++) {
                const p = this.board.getPiece(x, y);
                if (p && p.isMatched) {
                    piecesToDestroy.add(p);
                }
            }
        }

        // Handle booster activations
        const cellsToDestroy = new Set<string>();
        piecesToDestroy.forEach(p => {
            cellsToDestroy.add(`${p.gridX},${p.gridY}`);
            if (p.boosterId) {
                this.activateBooster(p, cellsToDestroy);
                this.playBoosterEffect(p);
            }
        });

        // Convert cells to pieces
        const finalPiecesToDestroy: Phaser.GameObjects.Sprite[] = [];
        const hitObstacles = new Set<string>();

        cellsToDestroy.forEach(key => {
            const [x, y] = key.split(',').map(Number);
            const p = this.board.getPiece(x, y);
            if (p) {
                if (p.sprite) finalPiecesToDestroy.push(p.sprite);
                this.board.setPiece(x, y, null);
                
                // Hit adjacent obstacles
                const adjacent = [
                    { dx: 0, dy: -1 },
                    { dx: 0, dy: 1 },
                    { dx: -1, dy: 0 },
                    { dx: 1, dy: 0 }
                ];

                adjacent.forEach(dir => {
                    const obsX = x + dir.dx;
                    const obsY = y + dir.dy;
                    const obsKey = `${obsX},${obsY}`;
                    if (!hitObstacles.has(obsKey)) {
                        const obs = this.board.getObstacle(obsX, obsY);
                        if (obs) {
                            obs.onAdjacentMatch(this.board);
                            hitObstacles.add(obsKey);
                        }
                    }
                });
                
                // Also hit obstacle on the same cell
                const sameCellKey = `${x},${y}`;
                if (!hitObstacles.has(sameCellKey)) {
                    const obs = this.board.getObstacle(x, y);
                    if (obs) {
                        obs.onHit(1, this.board);
                        hitObstacles.add(sameCellKey);
                    }
                }
            }
        });

        // Spawn new boosters
        newBoosters.forEach(b => {
            const newPiece = new Piece(b.id, b.x, b.y, b.boosterId);
            this.board.setPiece(b.x, b.y, newPiece);
            
            const px = GridConfig.offsetX + b.x * GridConfig.cellSize + GridConfig.cellSize / 2;
            const py = GridConfig.offsetY + b.y * GridConfig.cellSize + GridConfig.cellSize / 2;
            
            let textureKey = PieceRegistry[b.id]?.textureKey || b.id;
            if (b.boosterId === 'PIMENT_ROUGE') textureKey = 'booster_piment';
            else if (b.boosterId === 'MORTIER') textureKey = 'booster_mortier';
            else if (b.boosterId === 'MORTIER_GEANT') textureKey = 'booster_mortier_geant';
            else if (b.boosterId === 'WAX_DORE') textureKey = 'booster_wax_dore';

            const sprite = this.scene.add.sprite(px, py, textureKey);
            sprite.setDisplaySize(GridConfig.cellSize * 0.8, GridConfig.cellSize * 0.8);
            sprite.setInteractive();
            newPiece.setSprite(sprite);
        });

        // Animate destruction
        if (finalPiecesToDestroy.length > 0) {
            this.scene.tweens.add({
                targets: finalPiecesToDestroy,
                scaleX: 0,
                scaleY: 0,
                duration: 200,
                onComplete: () => {
                    finalPiecesToDestroy.forEach(s => s.destroy());
                    this.fillAndDrop(onComplete);
                }
            });
        } else {
            this.fillAndDrop(onComplete);
        }
    }

    private showComboText(combo: number) {
        const text = this.scene.add.text(
            this.scene.cameras.main.centerX,
            this.scene.cameras.main.centerY,
            `Combo x${combo}!`,
            {
                fontFamily: 'monospace',
                fontSize: '48px',
                color: '#ffcc00',
                stroke: '#000000',
                strokeThickness: 6,
                fontStyle: 'bold'
            }
        ).setOrigin(0.5).setDepth(100);

        this.scene.tweens.add({
            targets: text,
            scale: 1.5,
            alpha: 0,
            y: this.scene.cameras.main.centerY - 100,
            duration: 1200,
            ease: 'Power2',
            onComplete: () => text.destroy()
        });
    }

    private showFloatingScore(score: number, gridX: number, gridY: number) {
        const px = GridConfig.offsetX + gridX * GridConfig.cellSize + GridConfig.cellSize / 2;
        const py = GridConfig.offsetY + gridY * GridConfig.cellSize + GridConfig.cellSize / 2;

        const text = this.scene.add.text(px, py, `+${score}`, {
            fontFamily: 'monospace',
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.scene.tweens.add({
            targets: text,
            y: py - 50,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => text.destroy()
        });
    }

    private playBoosterEffect(piece: Piece) {
        const px = GridConfig.offsetX + piece.gridX * GridConfig.cellSize + GridConfig.cellSize / 2;
        const py = GridConfig.offsetY + piece.gridY * GridConfig.cellSize + GridConfig.cellSize / 2;

        if (piece.boosterId === 'PIMENT_ROUGE') {
            // Cross explosion (horizontal and vertical lines)
            const hLine = this.scene.add.rectangle(px, py, this.board.cols * GridConfig.cellSize, GridConfig.cellSize * 0.8, 0xff0000, 0.6);
            const vLine = this.scene.add.rectangle(px, py, GridConfig.cellSize * 0.8, this.board.rows * GridConfig.cellSize, 0xff0000, 0.6);
            
            this.scene.tweens.add({
                targets: [hLine, vLine],
                alpha: 0,
                scaleX: 1.2,
                scaleY: 1.2,
                duration: 400,
                onComplete: () => {
                    hLine.destroy();
                    vLine.destroy();
                }
            });
        } else if (piece.boosterId === 'MORTIER') {
            // 3x3 explosion
            const circle = this.scene.add.circle(px, py, GridConfig.cellSize * 1.5, 0xffaa00, 0.6);
            this.scene.tweens.add({
                targets: circle,
                alpha: 0,
                scale: 1.5,
                duration: 400,
                onComplete: () => circle.destroy()
            });
        } else if (piece.boosterId === 'WAX_DORE') {
            // Lightning effect (just a big flash for now)
            const flash = this.scene.add.rectangle(
                this.scene.cameras.main.centerX, 
                this.scene.cameras.main.centerY, 
                this.scene.cameras.main.width, 
                this.scene.cameras.main.height, 
                0xffffff, 0.8
            );
            this.scene.tweens.add({
                targets: flash,
                alpha: 0,
                duration: 500,
                onComplete: () => flash.destroy()
            });
        }
    }

    private activateBooster(piece: Piece, cellsToDestroy: Set<string>) {
        if (!piece.boosterId) return;
        const effect = BoosterRegistry[piece.boosterId];
        if (!effect) return;

        const affected = effect.getAffectedCells(this.board, piece);
        affected.forEach(cell => {
            const key = `${cell.x},${cell.y}`;
            if (!cellsToDestroy.has(key)) {
                cellsToDestroy.add(key);
                const p = this.board.getPiece(cell.x, cell.y);
                if (p && p.boosterId) {
                    // Recursively activate boosters
                    this.activateBooster(p, cellsToDestroy);
                    this.playBoosterEffect(p);
                }
            }
        });
    }

    private fillAndDrop(onComplete: () => void) {
        const drops = this.board.fillEmptySpaces();
        if (drops.length === 0) {
            this.processMatches(onComplete);
            return;
        }

        let completedDrops = 0;
        drops.forEach(drop => {
            const piece = drop.piece;
            const startY = GridConfig.offsetY + drop.startY * GridConfig.cellSize + GridConfig.cellSize / 2;
            const endY = GridConfig.offsetY + drop.endY * GridConfig.cellSize + GridConfig.cellSize / 2;
            const x = GridConfig.offsetX + piece.gridX * GridConfig.cellSize + GridConfig.cellSize / 2;

            if (!piece.sprite) {
                // Create new sprite for spawned pieces
                let textureKey = PieceRegistry[piece.id]?.textureKey || piece.id;
                if (piece.boosterId === 'PIMENT_ROUGE') textureKey = 'booster_piment';
                else if (piece.boosterId === 'MORTIER') textureKey = 'booster_mortier';
                else if (piece.boosterId === 'MORTIER_GEANT') textureKey = 'booster_mortier_geant';
                else if (piece.boosterId === 'WAX_DORE') textureKey = 'booster_wax_dore';

                piece.sprite = this.scene.add.sprite(x, startY, textureKey);
                piece.sprite.setDisplaySize(GridConfig.cellSize * 0.8, GridConfig.cellSize * 0.8);
                piece.sprite.setInteractive();
            }

            piece.isMoving = true;
            const distance = drop.endY - drop.startY;
            const duration = Math.min(distance * GridConfig.fallSpeed, 500); // Cap fall duration

            this.scene.tweens.add({
                targets: piece.sprite,
                y: endY,
                duration: duration,
                ease: 'Bounce.easeOut',
                onComplete: () => {
                    piece.isMoving = false;
                    completedDrops++;
                    if (completedDrops === drops.length) {
                        // After all drops, check for new matches
                        this.processMatches(onComplete);
                    }
                }
            });
        });
    }
}







