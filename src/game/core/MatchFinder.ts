import { Board } from './Board';
import { Piece } from './Piece';

export interface MatchResult {
    pieces: Piece[];
    type: '3' | '4' | '5' | 'L' | 'T' | 'CROSS';
    center?: { x: number, y: number };
}

export class MatchFinder {
    public static findMatches(board: Board): MatchResult[] {
        const results: MatchResult[] = [];
        const horizontalMatches: Piece[][] = [];
        const verticalMatches: Piece[][] = [];

        // Find all horizontal lines >= 3
        for (let y = 0; y < board.rows; y++) {
            let matchLen = 1;
            for (let x = 0; x < board.cols; x++) {
                let checkMatch = false;
                if (x === board.cols - 1) {
                    checkMatch = true;
                } else {
                    const current = board.getPiece(x, y);
                    const next = board.getPiece(x + 1, y);
                    if (current && next && current.id === next.id && !current.isMoving && !next.isMoving) {
                        matchLen++;
                    } else {
                        checkMatch = true;
                    }
                }

                if (checkMatch) {
                    if (matchLen >= 3) {
                        const matchGroup: Piece[] = [];
                        for (let i = 0; i < matchLen; i++) {
                            const p = board.getPiece(x - i, y);
                            if (p) matchGroup.push(p);
                        }
                        horizontalMatches.push(matchGroup);
                    }
                    matchLen = 1;
                }
            }
        }

        // Find all vertical lines >= 3
        for (let x = 0; x < board.cols; x++) {
            let matchLen = 1;
            for (let y = 0; y < board.rows; y++) {
                let checkMatch = false;
                if (y === board.rows - 1) {
                    checkMatch = true;
                } else {
                    const current = board.getPiece(x, y);
                    const next = board.getPiece(x, y + 1);
                    if (current && next && current.id === next.id && !current.isMoving && !next.isMoving) {
                        matchLen++;
                    } else {
                        checkMatch = true;
                    }
                }

                if (checkMatch) {
                    if (matchLen >= 3) {
                        const matchGroup: Piece[] = [];
                        for (let i = 0; i < matchLen; i++) {
                            const p = board.getPiece(x, y - i);
                            if (p) matchGroup.push(p);
                        }
                        verticalMatches.push(matchGroup);
                    }
                    matchLen = 1;
                }
            }
        }

        const usedHorizontal = new Set<Piece[]>();
        const usedVertical = new Set<Piece[]>();

        // Detect intersections (L, T, Cross)
        for (const hMatch of horizontalMatches) {
            for (const vMatch of verticalMatches) {
                // Find intersection piece
                const intersection = hMatch.find(hp => vMatch.includes(hp));
                if (intersection) {
                    usedHorizontal.add(hMatch);
                    usedVertical.add(vMatch);

                    const combined = Array.from(new Set([...hMatch, ...vMatch]));
                    const hLen = hMatch.length;
                    const vLen = vMatch.length;
                    
                    let type: MatchResult['type'] = 'L';
                    
                    // Determine if it's L, T, or Cross based on intersection position
                    const hIndex = hMatch.indexOf(intersection);
                    const vIndex = vMatch.indexOf(intersection);
                    
                    const isHEnd = hIndex === 0 || hIndex === hLen - 1;
                    const isVEnd = vIndex === 0 || vIndex === vLen - 1;

                    if (!isHEnd && !isVEnd) {
                        type = 'CROSS';
                    } else if (!isHEnd || !isVEnd) {
                        type = 'T';
                    } else {
                        type = 'L';
                    }

                    results.push({
                        pieces: combined,
                        type,
                        center: { x: intersection.gridX, y: intersection.gridY }
                    });
                }
            }
        }

        // Add remaining non-intersecting matches
        for (const hMatch of horizontalMatches) {
            if (!usedHorizontal.has(hMatch)) {
                results.push({
                    pieces: hMatch,
                    type: hMatch.length === 3 ? '3' : hMatch.length === 4 ? '4' : '5'
                });
            }
        }

        for (const vMatch of verticalMatches) {
            if (!usedVertical.has(vMatch)) {
                results.push({
                    pieces: vMatch,
                    type: vMatch.length === 3 ? '3' : vMatch.length === 4 ? '4' : '5'
                });
            }
        }

        // Mark pieces as matched
        results.forEach(res => {
            res.pieces.forEach(p => p.isMatched = true);
        });

        return results;
    }
}

