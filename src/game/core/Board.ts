import { Piece } from './Piece';
import { GridConfig } from '../config/GridConfig';
import { getBasePieceIds } from '../config/PieceRegistry';
import { IObstacle } from '../types/ObstacleType';

export class Board {
    public grid: (Piece | null)[][];
    public obstacles: (IObstacle | null)[][];
    public cols: number;
    public rows: number;
    private availablePieceIds: string[];

    constructor(cols: number = GridConfig.cols, rows: number = GridConfig.rows) {
        this.cols = cols;
        this.rows = rows;
        this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
        this.obstacles = Array.from({ length: rows }, () => Array(cols).fill(null));
        this.availablePieceIds = getBasePieceIds();
    }

    public initialize() {
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                // If there's an impassable obstacle, don't place a piece
                const obs = this.getObstacle(x, y);
                if (obs && !obs.isPassable()) {
                    continue;
                }

                let randomId = this.getRandomPieceId();
                // Prevent initial matches
                while (this.wouldCauseMatch(x, y, randomId)) {
                    randomId = this.getRandomPieceId();
                }
                this.grid[y][x] = new Piece(randomId, x, y);
            }
        }
    }

    public getPiece(x: number, y: number): Piece | null {
        if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return null;
        return this.grid[y][x];
    }

    public setPiece(x: number, y: number, piece: Piece | null) {
        if (x >= 0 && x < this.cols && y >= 0 && y < this.rows) {
            this.grid[y][x] = piece;
            if (piece) {
                piece.gridX = x;
                piece.gridY = y;
            }
        }
    }

    public getObstacle(x: number, y: number): IObstacle | null {
        if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return null;
        return this.obstacles[y][x];
    }

    public setObstacle(x: number, y: number, obstacle: IObstacle | null) {
        if (x >= 0 && x < this.cols && y >= 0 && y < this.rows) {
            this.obstacles[y][x] = obstacle;
            if (obstacle) {
                obstacle.gridX = x;
                obstacle.gridY = y;
            }
        }
    }

    public swapPieces(p1: Piece, p2: Piece) {
        const tempX = p1.gridX;
        const tempY = p1.gridY;
        
        this.setPiece(p2.gridX, p2.gridY, p1);
        this.setPiece(tempX, tempY, p2);
    }

    private getRandomPieceId(): string {
        const index = Math.floor(Math.random() * this.availablePieceIds.length);
        return this.availablePieceIds[index];
    }

    private wouldCauseMatch(x: number, y: number, id: string): boolean {
        // Check horizontal
        if (x >= 2 && this.grid[y][x - 1]?.id === id && this.grid[y][x - 2]?.id === id) {
            return true;
        }
        // Check vertical
        if (y >= 2 && this.grid[y - 1][x]?.id === id && this.grid[y - 2][x]?.id === id) {
            return true;
        }
        return false;
    }

    public fillEmptySpaces(): { piece: Piece, startY: number, endY: number }[] {
        const newPieces: { piece: Piece, startY: number, endY: number }[] = [];
        for (let x = 0; x < this.cols; x++) {
            let emptySpaces = 0;
            for (let y = this.rows - 1; y >= 0; y--) {
                const obstacle = this.getObstacle(x, y);
                // If there's an impassable obstacle, pieces can't fall through it
                if (obstacle && !obstacle.isPassable()) {
                    // Reset empty spaces below this obstacle (pieces above can't fall past it)
                    emptySpaces = 0;
                    continue;
                }

                if (this.grid[y][x] === null) {
                    emptySpaces++;
                } else if (emptySpaces > 0) {
                    // Move piece down
                    const piece = this.grid[y][x]!;
                    this.setPiece(x, y + emptySpaces, piece);
                    this.setPiece(x, y, null);
                    newPieces.push({ piece, startY: y, endY: y + emptySpaces });
                }
            }
            
            // Spawn new pieces at the top
            for (let i = 0; i < emptySpaces; i++) {
                const newY = emptySpaces - 1 - i;
                const piece = new Piece(this.getRandomPieceId(), x, newY);
                this.setPiece(x, newY, piece);
                newPieces.push({ piece, startY: newY - emptySpaces, endY: newY });
            }
        }
        return newPieces;
    }
}


