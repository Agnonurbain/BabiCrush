import { PieceDefinition } from '../types/PieceType';

// Data-driven registry for all piece types.
// Open/Closed Principle: Add new pieces here without modifying core logic.
export const PieceRegistry: Record<string, PieceDefinition> = {
    ALLOCO: {
        id: 'ALLOCO',
        textureKey: 'piece_alloco',
        points: 10,
        color: 0xE8740C, // Orange/Golden
        shape: 'rect'
    },
    GARBA: {
        id: 'GARBA',
        textureKey: 'piece_garba',
        points: 10,
        color: 0xC4A465, // Beige/Brown
        shape: 'circle'
    },
    GNAMAKOUDJI: {
        id: 'GNAMAKOUDJI',
        textureKey: 'piece_gnamakoudji',
        points: 10,
        color: 0xF4C430, // Bright Yellow
        shape: 'cup'
    },
    BISSAP: {
        id: 'BISSAP',
        textureKey: 'piece_bissap',
        points: 10,
        color: 0x8B1A4A, // Deep Purple/Red
        shape: 'cup'
    },
    DJOUMBLE: {
        id: 'DJOUMBLE',
        textureKey: 'piece_djoumble',
        points: 10,
        color: 0xD4A055, // Light Brown/Golden
        shape: 'circle'
    },
    KLENKE: {
        id: 'KLENKE',
        textureKey: 'piece_klenke',
        points: 10,
        color: 0x8B4513, // Reddish Brown
        shape: 'oval'
    },
    WAX_WILD: {
        id: 'WAX_WILD',
        textureKey: 'piece_wax',
        points: 20,
        color: 0xFFD700, // Gold/Multicolor
        shape: 'diamond'
    }
};

export const getBasePieceIds = () => [
    'ALLOCO', 'GARBA', 'GNAMAKOUDJI', 'BISSAP', 'DJOUMBLE', 'KLENKE'
];
