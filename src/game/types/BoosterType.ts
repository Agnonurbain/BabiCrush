import { Board } from '../core/Board';
import { Piece } from '../core/Piece';

export interface IBoosterEffect {
    id: string;
    // Returns an array of grid coordinates that this booster will destroy/affect
    getAffectedCells(board: Board, centerPiece: Piece): {x: number, y: number}[];
}

