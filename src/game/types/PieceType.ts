export interface PieceDefinition {
    id: string;
    textureKey: string;
    points: number;
    color: number; // Used for placeholder generation
    shape: 'rect' | 'circle' | 'cup' | 'diamond' | 'oval'; // Used for placeholder generation
}
