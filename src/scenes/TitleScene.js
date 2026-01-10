/**
 * タイトルシーン
 */
class TitleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TitleScene' });
        this.selectedFoam = 'normal';
        this.selectedStage = 'heart';
    }
    
    create() {
        const { width, height } = this.cameras.main;
        
        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        
        // 木目パターン（簡易）
        for (let i = 0; i < 20; i++) {
            const y = i * (height / 20);
            const alpha = 0.03 + Math.random() * 0.02;
            this.add.rectangle(width / 2, y, width, 2, 0xD4A574, alpha);
        }
        
        // タイトル
        this.add.text(width / 2, 150, '☕', {
            fontSize: '120px'
        }).setOrigin(0.5);
        
        this.add.text(width / 2, 280, 'ひとふで', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '48px',
            color: '#D4A574',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        this.add.text(width / 2, 340, 'ラテアーティスト', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '36px',
            color: '#FFF8F0'
        }).setOrigin(0.5);
        
        // お題選択
        this.add.text(width / 2, 450, '― お題を選択 ―', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#D4A574'
        }).setOrigin(0.5);
        
        this.stageButtons = {};
        const stages = ['heart', 'leaf', 'bear', 'free'];
        const stageEmojis = { heart: '❤️', leaf: '🌿', bear: '🐻', free: '🎨' };
        
        stages.forEach((stage, index) => {
            const x = width / 2 + (index - 1.5) * 120;
            const btn = this.createStageButton(x, 530, stageEmojis[stage], stage);
            this.stageButtons[stage] = btn;
        });
        
        // 硬さ選択
        this.add.text(width / 2, 650, '― 泡の硬さを選択 ―', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#D4A574'
        }).setOrigin(0.5);
        
        this.foamButtons = {};
        const foams = ['soft', 'normal', 'hard'];
        
        foams.forEach((foam, index) => {
            const x = width / 2 + (index - 1) * 180;
            const btn = this.createFoamButton(x, 750, foam);
            this.foamButtons[foam] = btn;
        });
        
        // 泡の説明テキスト
        this.foamDescText = this.add.text(width / 2, 820, '', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '16px',
            color: '#AAAAAA',
            align: 'center'
        }).setOrigin(0.5);
        
        // スタートボタン
        this.createStartButton(width / 2, 950);
        
        // ギャラリーボタン
        this.createGalleryButton(width / 2, 1050);
        
        
        // 説明テキスト
        this.add.text(width / 2, 1100, '指でなぞって\nラテアートを描こう！', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '22px',
            color: '#888888',
            align: 'center'
        }).setOrigin(0.5);
        
        // 初期選択状態を更新
        this.updateStageSelection();
        this.updateFoamSelection();
    }
    
    createStageButton(x, y, emoji, stageId) {
        const container = this.add.container(x, y);
        
        const bg = this.add.circle(0, 0, 50, 0x3C2415);
        const text = this.add.text(0, 0, emoji, {
            fontSize: '40px'
        }).setOrigin(0.5);
        
        const label = this.add.text(0, 70, StageData[stageId].name, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '18px',
            color: '#FFF8F0'
        }).setOrigin(0.5);
        
        container.add([bg, text, label]);
        container.setSize(100, 140);
        container.setInteractive();
        
        container.on('pointerdown', () => {
            this.selectedStage = stageId;
            this.updateStageSelection();
            HapticManager.vibrate([10]);
        });
        
        container.bg = bg;
        return container;
    }
    
    createFoamButton(x, y, foamId) {
        const preset = FoamPresets[foamId];
        const container = this.add.container(x, y);
        
        const bg = this.add.image(0, 0, 'button');
        const text = this.add.text(0, -5, preset.name, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '20px',
            color: '#3C2415',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        const label = this.add.text(0, 50, preset.label, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '16px',
            color: '#888888'
        }).setOrigin(0.5);
        
        container.add([bg, text, label]);
        container.setSize(200, 100);
        container.setInteractive();
        
        container.on('pointerdown', () => {
            this.selectedFoam = foamId;
            this.updateFoamSelection();
            HapticManager.vibrate([10]);
        });
        
        container.bg = bg;
        return container;
    }
    
    createStartButton(x, y) {
        const container = this.add.container(x, y);
        
        const bg = this.add.rectangle(0, 0, 280, 80, 0x7CB342, 1);
        bg.setStrokeStyle(3, 0xFFFFFF, 0.3);
        
        const text = this.add.text(0, 0, 'START', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '36px',
            color: '#FFFFFF',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        container.add([bg, text]);
        container.setSize(280, 80);
        container.setInteractive();
        
        // ホバー/タップエフェクト
        container.on('pointerover', () => {
            this.tweens.add({
                targets: container,
                scale: 1.05,
                duration: 100
            });
        });
        
        container.on('pointerout', () => {
            this.tweens.add({
                targets: container,
                scale: 1,
                duration: 100
            });
        });
        
        container.on('pointerdown', () => {
            HapticManager.vibrate([20]);
            this.tweens.add({
                targets: container,
                scale: 0.95,
                duration: 50,
                yoyo: true,
                onComplete: () => {
                    this.startGame();
                }
            });
        });
        
        // 脈動アニメーション
        this.tweens.add({
            targets: container,
            scale: 1.03,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    createGalleryButton(x, y) {
        const container = this.add.container(x, y);
        
        const text = this.add.text(0, 0, 'View Gallery', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#D4A574',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // Underline
        const line = this.add.rectangle(0, 20, 140, 2, 0xD4A574);
        
        container.add([text, line]);
        container.setSize(160, 50);
        container.setInteractive({ useHandCursor: true });
        
        container.on('pointerdown', () => {
            this.scene.start('GalleryScene');
        });
        
        // Hover effect
        container.on('pointerover', () => {
             text.setColor('#FFFFFF');
             line.setFillStyle(0xFFFFFF);
             this.tweens.add({
                 targets: container,
                 scale: 1.1,
                 duration: 100
             });
        });
        
        container.on('pointerout', () => {
             text.setColor('#D4A574');
             line.setFillStyle(0xD4A574);
             this.tweens.add({
                 targets: container,
                 scale: 1,
                 duration: 100
             });
        });
    }

    updateStageSelection() {
        for (const [id, btn] of Object.entries(this.stageButtons)) {
            const isSelected = id === this.selectedStage;
            btn.bg.setFillStyle(isSelected ? 0x7CB342 : 0x3C2415);
        }
    }
    
    updateFoamSelection() {
        for (const [id, btn] of Object.entries(this.foamButtons)) {
            const isSelected = id === this.selectedFoam;
            btn.bg.setTexture(isSelected ? 'button_selected' : 'button');
        }
        
        // 説明テキスト更新
        const preset = FoamPresets[this.selectedFoam];
        if (this.foamDescText && preset.description) {
            this.foamDescText.setText(preset.description);
        }
    }
    
    startGame() {
        this.scene.start('GameScene', {
            foamType: this.selectedFoam,
            stageId: this.selectedStage
        });
    }
}

