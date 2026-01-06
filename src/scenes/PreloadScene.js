/**
 * プリロードシーン - アセット読み込み
 */
class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }
    
    preload() {
        // プログレスバー表示
        this.createProgressBar();
        
        // 動的テクスチャ生成（アセットなしでも動作）
        this.createTextures();
    }
    
    create() {
        // タイトルシーンへ
        this.time.delayedCall(500, () => {
            this.scene.start('TitleScene');
        });
    }
    
    createProgressBar() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        
        // ローディングテキスト
        const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
            fontFamily: 'Arial',
            fontSize: '32px',
            color: '#D4A574'
        }).setOrigin(0.5);
        
        // プログレスバー背景
        const progressBox = this.add.rectangle(width / 2, height / 2 + 20, 400, 30, 0x3C2415);
        
        // プログレスバー
        const progressBar = this.add.rectangle(width / 2 - 190, height / 2 + 20, 0, 20, 0xD4A574);
        progressBar.setOrigin(0, 0.5);
        
        // プログレス更新
        this.load.on('progress', (value) => {
            progressBar.width = 380 * value;
        });
    }
    
    createTextures() {
        // カップテクスチャ
        this.createCupTexture();
        
        // ボタンテクスチャ
        this.createButtonTexture();
        
        // ミルクピッチャーテクスチャ
        this.createMilkPitcherTexture();
        
        // ミルクジャグアイコンテクスチャ
        this.createMilkJugIconTexture();
    }
    
    createMilkPitcherTexture() {
        const width = 80;
        const height = 120;
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // ピッチャー本体（半透明の黒）
        graphics.fillStyle(0x000000, 0.5);
        
        // 本体（楕円形）
        graphics.fillEllipse(width / 2, height * 0.6, width * 0.7, height * 0.6);
        
        // 注ぎ口（三角形）
        graphics.beginPath();
        graphics.moveTo(width * 0.15, height * 0.35);
        graphics.lineTo(width * 0.05, height * 0.15);
        graphics.lineTo(width * 0.35, height * 0.35);
        graphics.closePath();
        graphics.fillPath();
        
        // ハンドル
        graphics.lineStyle(8, 0x000000, 0.5);
        graphics.beginPath();
        graphics.arc(width * 0.85, height * 0.55, 20, -Math.PI * 0.4, Math.PI * 0.4, false);
        graphics.strokePath();
        
        graphics.generateTexture('milk_pitcher', width, height);
        graphics.destroy();
    }
    
    createMilkJugIconTexture() {
        const size = 50;
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 背景円
        graphics.fillStyle(0x3C2415, 1);
        graphics.fillCircle(size / 2, size / 2, size / 2);
        
        // ピッチャーアイコン（白）
        graphics.fillStyle(0xFFFFFF, 0.9);
        graphics.fillEllipse(size / 2, size * 0.55, size * 0.4, size * 0.35);
        
        // 注ぎ口
        graphics.beginPath();
        graphics.moveTo(size * 0.25, size * 0.35);
        graphics.lineTo(size * 0.18, size * 0.2);
        graphics.lineTo(size * 0.4, size * 0.35);
        graphics.closePath();
        graphics.fillPath();
        
        // ハンドル
        graphics.lineStyle(3, 0xFFFFFF, 0.9);
        graphics.beginPath();
        graphics.arc(size * 0.78, size * 0.5, 8, -Math.PI * 0.4, Math.PI * 0.4, false);
        graphics.strokePath();
        
        graphics.generateTexture('milk_jug_icon', size, size);
        graphics.destroy();
        
        // 選択状態のアイコン
        const graphics2 = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 背景円（緑色）
        graphics2.fillStyle(0x7CB342, 1);
        graphics2.fillCircle(size / 2, size / 2, size / 2);
        
        // ピッチャーアイコン（白）
        graphics2.fillStyle(0xFFFFFF, 0.9);
        graphics2.fillEllipse(size / 2, size * 0.55, size * 0.4, size * 0.35);
        
        // 注ぎ口
        graphics2.beginPath();
        graphics2.moveTo(size * 0.25, size * 0.35);
        graphics2.lineTo(size * 0.18, size * 0.2);
        graphics2.lineTo(size * 0.4, size * 0.35);
        graphics2.closePath();
        graphics2.fillPath();
        
        // ハンドル
        graphics2.lineStyle(3, 0xFFFFFF, 0.9);
        graphics2.beginPath();
        graphics2.arc(size * 0.78, size * 0.5, 8, -Math.PI * 0.4, Math.PI * 0.4, false);
        graphics2.strokePath();
        
        graphics2.generateTexture('milk_jug_icon_active', size, size);
        graphics2.destroy();
    }
    
    createCupTexture() {
        const size = 600;
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // カップ外側（影）
        graphics.fillStyle(0x2D2420, 1);
        graphics.fillCircle(size / 2 + 5, size / 2 + 5, size / 2 - 10);
        
        // カップ縁
        graphics.fillStyle(0xF5EDE4, 1);
        graphics.fillCircle(size / 2, size / 2, size / 2 - 10);
        
        // コーヒー表面
        graphics.fillStyle(0x3C2415, 1);
        graphics.fillCircle(size / 2, size / 2, size / 2 - 30);
        
        // クレマ（外周のグラデーション）
        for (let i = 0; i < 20; i++) {
            const radius = size / 2 - 30 - i * 2;
            const alpha = 0.3 - i * 0.015;
            graphics.fillStyle(0xD4A574, Math.max(0, alpha));
            graphics.fillCircle(size / 2, size / 2, radius);
        }
        
        graphics.generateTexture('cup', size, size);
        graphics.destroy();
    }
    
    createButtonTexture() {
        const width = 200;
        const height = 60;
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // ボタン背景
        graphics.fillStyle(0xD4A574, 1);
        graphics.fillRoundedRect(0, 0, width, height, 15);
        
        // ハイライト
        graphics.fillStyle(0xFFFFFF, 0.2);
        graphics.fillRoundedRect(5, 5, width - 10, height / 2 - 5, 10);
        
        graphics.generateTexture('button', width, height);
        graphics.destroy();
        
        // ボタン（選択状態）
        const graphics2 = this.make.graphics({ x: 0, y: 0, add: false });
        graphics2.fillStyle(0x7CB342, 1);
        graphics2.fillRoundedRect(0, 0, width, height, 15);
        graphics2.fillStyle(0xFFFFFF, 0.2);
        graphics2.fillRoundedRect(5, 5, width - 10, height / 2 - 5, 10);
        graphics2.generateTexture('button_selected', width, height);
        graphics2.destroy();
    }
}
