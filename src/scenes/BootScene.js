/**
 * ブートシーン - 最小アセット読み込み
 */
class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }
    
    preload() {
        // ローディング用の最小アセット
        // 泡テクスチャを動的生成
        this.createFoamTexture();
    }
    
    create() {
        // Firebase初期化
        if (typeof networkManager !== 'undefined') {
            networkManager.init();
        }
        this.scene.start('PreloadScene');
    }
    
    /**
     * 泡テクスチャを動的生成
     */
    createFoamTexture() {
        const size = 64;
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // グラデーション付きの白い円
        for (let i = size / 2; i > 0; i--) {
            const alpha = 1 - (i / (size / 2)) * 0.5;
            graphics.fillStyle(0xFFFFFF, alpha);
            graphics.fillCircle(size / 2, size / 2, i);
        }
        
        graphics.generateTexture('foam', size, size);
        graphics.destroy();
    }
}
