import Phaser from 'phaser';

export class PreloadScene extends Phaser.Scene {
    constructor() {
        super('PreloadScene');
    }

    preload() {
        // Generate fallback textures first
        this.generateFallbackTextures();

        // Load actual piece sprites (using PNG)
        this.load.image('piece_alloco', 'assets/sprites/pieces/alloco.png');
        this.load.image('piece_garba', 'assets/sprites/pieces/garba.png');
        this.load.image('piece_gnamakoudji', 'assets/sprites/pieces/gnamakoudji.png');
        this.load.image('piece_bissap', 'assets/sprites/pieces/bissap.png');
        this.load.image('piece_djoumble', 'assets/sprites/pieces/djoumble.png');
        this.load.image('piece_klenke', 'assets/sprites/pieces/klenke.png');
        this.load.image('piece_wax', 'assets/sprites/pieces/pagne_wax_01.png');

        // Load background
        this.load.image('bg_plateau', 'assets/backgrounds/bg_plateau.png');
        
        // Load boosters
        this.load.image('booster_piment', 'assets/sprites/boosters/piment_rouge.png');
        this.load.image('booster_mortier', 'assets/sprites/boosters/mortier.png');
        this.load.image('booster_mortier_geant', 'assets/sprites/boosters/mortier_geant.png');
        this.load.image('booster_wax_dore', 'assets/sprites/boosters/wax_dore.png');

        // Handle load errors by ignoring them so the fallback textures are used
        this.load.on('loaderror', (fileObj: any) => {
            console.log(`Missing asset: ${fileObj.key}, using fallback.`);
        });
    }

    private generateFallbackTextures() {
        const colors: Record<string, number> = {
            'piece_alloco': 0xE8740C,
            'piece_garba': 0xC4A465,
            'piece_gnamakoudji': 0xF4C430,
            'piece_bissap': 0x8B1A4A,
            'piece_djoumble': 0xD4A055,
            'piece_klenke': 0x8B4513,
            'piece_wax': 0xFFD700,
            'booster_piment': 0xFF0000,
            'booster_mortier': 0x000000,
            'booster_mortier_geant': 0x333333,
            'booster_wax_dore': 0xFFD700,
        };

        Object.entries(colors).forEach(([key, color]) => {
            const graphics = this.add.graphics();
            graphics.fillStyle(color, 1);
            graphics.fillRoundedRect(0, 0, 64, 64, 16);
            
            // Add some text or pattern to distinguish boosters
            if (key.startsWith('booster_')) {
                graphics.lineStyle(4, 0xffffff, 1);
                graphics.strokeRoundedRect(4, 4, 56, 56, 12);
            }

            graphics.generateTexture(key, 64, 64);
            graphics.destroy();
        });

        // Generate background fallback
        const bgGraphics = this.add.graphics();
        bgGraphics.fillStyle(0x222222, 1);
        bgGraphics.fillRect(0, 0, 800, 600);
        bgGraphics.generateTexture('bg_plateau', 800, 600);
        bgGraphics.destroy();
    }

    create() {
        this.scene.start('GameScene');
    }
}





