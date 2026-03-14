import { IBoosterEffect } from '../types/BoosterType';
import { Board } from './Board';
import { Piece } from './Piece';

export class PimentRouge implements IBoosterEffect {
    id = 'PIMENT_ROUGE';
    
    getAffectedCells(board: Board, centerPiece: Piece): {x: number, y: number}[] {
        const cells: {x: number, y: number}[] = [];
        // Determine direction based on swap, default to horizontal if no swap piece
        const isHorizontal = centerPiece.swappedWith ? Math.abs(centerPiece.swappedWith.gridX - centerPiece.gridX) > 0 : true;
        
        if (isHorizontal) {
            for (let x = 0; x < board.cols; x++) cells.push({ x, y: centerPiece.gridY });
        } else {
            for (let y = 0; y < board.rows; y++) cells.push({ x: centerPiece.gridX, y });
        }
        return cells;
    }
}

export class Mortier implements IBoosterEffect {
    id = 'MORTIER';
    
    getAffectedCells(board: Board, centerPiece: Piece): {x: number, y: number}[] {
        const cells: {x: number, y: number}[] = [];
        for (let y = -1; y <= 1; y++) {
            for (let x = -1; x <= 1; x++) {
                const targetX = centerPiece.gridX + x;
                const targetY = centerPiece.gridY + y;
                if (targetX >= 0 && targetX < board.cols && targetY >= 0 && targetY < board.rows) {
                    cells.push({ x: targetX, y: targetY });
                }
            }
        }
        return cells;
    }
}

export class MortierGeant implements IBoosterEffect {
    id = 'MORTIER_GEANT';
    
    getAffectedCells(board: Board, centerPiece: Piece): {x: number, y: number}[] {
        const cells: {x: number, y: number}[] = [];
        for (let y = -2; y <= 2; y++) {
            for (let x = -2; x <= 2; x++) {
                const targetX = centerPiece.gridX + x;
                const targetY = centerPiece.gridY + y;
                if (targetX >= 0 && targetX < board.cols && targetY >= 0 && targetY < board.rows) {
                    cells.push({ x: targetX, y: targetY });
                }
            }
        }
        return cells;
    }
}

export class WaxDore implements IBoosterEffect {
    id = 'WAX_DORE';
    
    getAffectedCells(board: Board, centerPiece: Piece): {x: number, y: number}[] {
        const cells: {x: number, y: number}[] = [];
        const targetId = centerPiece.swappedWith ? centerPiece.swappedWith.id : board.getPiece(centerPiece.gridX, centerPiece.gridY)?.id;
        
        if (!targetId) return cells;

        // If swapped with another WAX_DORE, clear the entire board
        if (centerPiece.swappedWith && centerPiece.swappedWith.boosterId === 'WAX_DORE') {
            for (let y = 0; y < board.rows; y++) {
                for (let x = 0; x < board.cols; x++) {
                    cells.push({ x, y });
                }
            }
            return cells;
        }

        for (let y = 0; y < board.rows; y++) {
            for (let x = 0; x < board.cols; x++) {
                const p = board.getPiece(x, y);
                if (p && p.id === targetId) {
                    cells.push({ x, y });
                }
            }
        }
        return cells;
    }
}

export const BoosterRegistry: Record<string, IBoosterEffect> = {
    'PIMENT_ROUGE': new PimentRouge(),
    'MORTIER': new Mortier(),
    'MORTIER_GEANT': new MortierGeant(),
    'WAX_DORE': new WaxDore()
};

