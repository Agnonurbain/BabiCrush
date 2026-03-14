import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        // Load minimal assets like splash screen logo here if needed
    }

    create() {
        this.scene.start('PreloadScene');
    }
}
