/**
 * ゲームシーン - メインプレイ
 */
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }
    
    init(data) {
        this.foamType = data.foamType || 'normal';
        this.stageId = data.stageId || 'heart';
        this.showMilkPitcher = true; // ミルクピッチャー表示フラグ（デフォルトON）
    }
    
    create() {
        const { width, height } = this.cameras.main;
        
        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        this.createWoodPattern();
        
        // カップ
        this.cup = this.add.image(GameConfig.cup.x, GameConfig.cup.y, 'cup');
        this.cup.setDepth(1);
        
        // メタボールレンダラー初期化
        this.metaballRenderer = new MetaballRenderer(this);
        
        // ガイドライン表示
        this.createGuide();
        
        // システム初期化
        this.foamConfig = FoamPresets[this.foamType];
        this.foamSimulator = new FoamSimulator(this, this.foamConfig);
        
        const cupBounds = {
            x: GameConfig.cup.x,
            y: GameConfig.cup.y,
            width: GameConfig.cup.radius * 2,
            height: GameConfig.cup.radius * 2
        };
        this.scoringSystem = new ScoringSystem(StageData[this.stageId], cupBounds);
        
        // デバッグ表示
        if (GameConfig.debug) {
            this.createDebugOverlay();
        }
        
        // 入力設定
        this.setupInput();
        
        // UI
        this.createUI();
        
        // ミルクピッチャー作成
        this.createMilkPitcher();
        
        // タイマー
        this.timeRemaining = GameConfig.game.timeLimit;
        this.isPlaying = true;
        this.hasDrawn = false;
        
        // 焼き付けタイマー（定期的に安定した泡をRenderTextureに焼き付け）
        this.time.addEvent({
            delay: 200, // 200msごと
            callback: this.bakeStableFoams,
            callbackScope: this,
            loop: true
        });
        
        // 開始演出
        this.startAnimation();
    }
    
    /**
     * 安定した泡をメタボールレンダラーに焼き付け
     */
    bakeStableFoams() {
        if (!this.metaballRenderer || !this.foamSimulator) return;
        
        const foams = this.foamSimulator.getActiveFoams();
        const stableFoams = foams.filter(f => f.isStable && f.visible);
        
        for (const foam of stableFoams) {
            this.metaballRenderer.bakeFoam(foam);
        }
    }
    
    createWoodPattern() {
        const { width, height } = this.cameras.main;
        for (let i = 0; i < 30; i++) {
            const y = i * (height / 30);
            const alpha = 0.02 + Math.random() * 0.02;
            this.add.rectangle(width / 2, y, width, 2, 0xD4A574, alpha);
        }
    }
    
    createGuide() {
        const stage = StageData[this.stageId];
        const cupBounds = {
            x: GameConfig.cup.x,
            y: GameConfig.cup.y,
            width: GameConfig.cup.radius * 2,
            height: GameConfig.cup.radius * 2
        };
        
        // ガイドラインを描画
        const graphics = this.add.graphics();
        graphics.setDepth(5);
        
        // ポイントを線で結ぶ
        graphics.lineStyle(3, 0xFFFFFF, 0.3);
        
        if (stage.guidePaths) {
            // パスが個別に定義されている場合（くまなど）
            for (const path of stage.guidePaths) {
                this.drawPath(graphics, path, cupBounds);
            }
        } else {
            // 一筆書きの場合（ハート、リーフなど）
            this.drawPath(graphics, stage.hitPoints, cupBounds);
        }
        
        graphics.strokePath();
        this.guideGraphics = graphics;
    }

    drawPath(graphics, points, cupBounds) {
        if (!points || points.length === 0) return;

        const firstPoint = points[0];
        const startX = cupBounds.x + (firstPoint.x - 0.5) * cupBounds.width;
        const startY = cupBounds.y + (firstPoint.y - 0.5) * cupBounds.height;
        
        graphics.moveTo(startX, startY);
        
        for (let i = 1; i < points.length; i++) {
            const p = points[i];
            const x = cupBounds.x + (p.x - 0.5) * cupBounds.width;
            const y = cupBounds.y + (p.y - 0.5) * cupBounds.height;
            graphics.lineTo(x, y);
        }
        
        // 閉じる
        graphics.lineTo(startX, startY);
    }
    
    createDebugOverlay() {
        // ヒットポイント表示
        const hitPoints = this.scoringSystem.getHitPoints();
        for (const point of hitPoints) {
            this.add.circle(point.worldX, point.worldY, 5, 0x00FF00, 0.5).setDepth(100);
        }
        
        // FPS表示
        this.fpsText = this.add.text(10, 10, '', {
            fontSize: '16px',
            color: '#00FF00'
        }).setDepth(100);
    }
    
    setupInput() {
        // ポインター入力
        this.input.on('pointerdown', (pointer) => {
            if (!this.isPlaying) return;
            if (this.isInsideCup(pointer.x, pointer.y)) {
                this.foamSimulator.startDrawing(pointer.x, pointer.y);
                this.hasDrawn = true;
                // ミルクピッチャー表示
                this.updateMilkPitcher(pointer.x, pointer.y, true);
            }
        });
        
        this.input.on('pointermove', (pointer) => {
            if (!this.isPlaying) return;
            if (pointer.isDown && this.isInsideCup(pointer.x, pointer.y)) {
                // ミルクピッチャー位置更新
                this.updateMilkPitcher(pointer.x, pointer.y, true);
            }
        });
        
        this.input.on('pointerup', () => {
            // ミルクピッチャー非表示
            this.updateMilkPitcher(0, 0, false);
            if (this.foamSimulator.isDrawing) {
                this.foamSimulator.stopDrawing();
                // 一筆書き終了は廃止 - 完成ボタンで終了する
            }
        });
    }
    
    isInsideCup(x, y) {
        const dx = x - GameConfig.cup.x;
        const dy = y - GameConfig.cup.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return dist < GameConfig.cup.radius - 30;
    }
    
    createUI() {
        const { width } = this.cameras.main;
        
        // タイマー表示
        const stage = StageData[this.stageId];
        const initialTimeText = stage.isFreeMode ? '∞' : '20.0';
        
        this.timerText = this.add.text(width / 2, 80, initialTimeText, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '48px',
            color: '#FFF8F0',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(50);
        
        // お題表示
        this.add.text(width / 2, 140, `お題: ${stage.name}`, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#D4A574'
        }).setOrigin(0.5).setDepth(50);
        
        // 硬さ表示
        this.add.text(width / 2, 180, `${FoamPresets[this.foamType].label}`, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '18px',
            color: '#888888'
        }).setOrigin(0.5).setDepth(50);
        
        // 説明
        this.instructionText = this.add.text(width / 2, 1080, '自由に描いて\n完成したらボタンを押してね！', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '20px',
            color: '#FFF8F0',
            align: 'center'
        }).setOrigin(0.5).setDepth(50);
        
        // 完成ボタン
        this.createCompleteButton();
        
        // ミルクジャグアイコンボタン
        this.createMilkJugButton();
    }
    
    createCompleteButton() {
        const { width } = this.cameras.main;
        
        const container = this.add.container(width / 2, 1180);
        
        const bg = this.add.rectangle(0, 0, 240, 70, 0x7CB342, 1);
        bg.setStrokeStyle(3, 0xFFFFFF, 0.3);
        
        const text = this.add.text(0, 0, '完成！', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '32px',
            color: '#FFFFFF',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        container.add([bg, text]);
        container.setSize(240, 70);
        container.setInteractive();
        container.setDepth(50);
        
        // ホバーエフェクト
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
        
        // クリックで完成
        container.on('pointerdown', () => {
            HapticManager.vibrate([20]);
            this.tweens.add({
                targets: container,
                scale: 0.95,
                duration: 50,
                yoyo: true,
                onComplete: () => {
                    this.endGame();
                }
            });
        });
        
        // 脈動アニメーション
        this.tweens.add({
            targets: container,
            scale: 1.02,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        this.completeButton = container;
    }
    
    createMilkJugButton() {
        const { width } = this.cameras.main;
        
        // アイコンボタン作成
        this.milkJugButton = this.add.image(width - 40, 80, this.showMilkPitcher ? 'milk_jug_icon_active' : 'milk_jug_icon');
        this.milkJugButton.setDepth(100);
        this.milkJugButton.setInteractive({ useHandCursor: true });
        
        // クリック時のトグル処理
        this.milkJugButton.on('pointerdown', (pointer) => {
            pointer.event.stopPropagation();
            this.showMilkPitcher = !this.showMilkPitcher;
            this.milkJugButton.setTexture(this.showMilkPitcher ? 'milk_jug_icon_active' : 'milk_jug_icon');
            
            // フィードバックアニメーション
            this.tweens.add({
                targets: this.milkJugButton,
                scale: 1.2,
                duration: 100,
                yoyo: true
            });
        });
    }
    
    createMilkPitcher() {
        // ミルクピッチャー画像（非表示で作成）
        this.milkPitcher = this.add.image(0, 0, 'milk_pitcher');
        this.milkPitcher.setDepth(200);
        this.milkPitcher.setVisible(false);
        this.milkPitcher.setOrigin(0.3, 1); // 注ぎ口がポインター位置に来るように調整
    }
    
    updateMilkPitcher(x, y, visible) {
        if (!this.milkPitcher) return;
        
        if (visible && this.showMilkPitcher) {
            this.milkPitcher.setPosition(x, y);
            this.milkPitcher.setVisible(true);
        } else {
            this.milkPitcher.setVisible(false);
        }
    }
    
    startAnimation() {
        // カップ登場アニメーション
        this.cup.setScale(0);
        this.tweens.add({
            targets: this.cup,
            scale: 1,
            duration: 500,
            ease: 'Back.easeOut'
        });
        
        // ガイドフェードイン
        this.guideGraphics.setAlpha(0);
        this.tweens.add({
            targets: this.guideGraphics,
            alpha: 0.4,
            duration: 800,
            delay: 300
        });
    }
    
    update(time, delta) {
        if (!this.isPlaying) return;
        
        // 描画更新（タップ＆ホールド対応）
        if (this.foamSimulator.isDrawing) {
            const pointer = this.input.activePointer;
            if (pointer.isDown && this.isInsideCup(pointer.x, pointer.y)) {
                // 秒単位のdeltaを渡す
                this.foamSimulator.updateDrawing(pointer.x, pointer.y, delta / 1000);
            }
        }
        
        // タイマー更新（フリーモード以外）
        if (!StageData[this.stageId].isFreeMode) {
            this.timeRemaining -= delta;
            const seconds = Math.max(0, this.timeRemaining / 1000);
            this.timerText.setText(seconds.toFixed(1));
            
            // 残り時間が少ない時の警告色
            if (seconds < 5) {
                this.timerText.setColor('#FF6B6B');
            }
            
            // 時間切れ
            if (this.timeRemaining <= 0 && this.hasDrawn) {
                this.endGame();
            }
        }
        
        // デバッグFPS
        if (GameConfig.debug && this.fpsText) {
            this.fpsText.setText(`FPS: ${Math.round(this.game.loop.actualFps)}`);
        }
    }
    
    endGame() {
        if (!this.isPlaying) return;
        this.isPlaying = false;
        
        this.foamSimulator.stopDrawing();
        
        // フリーモードなら名前入力
        if (StageData[this.stageId].isFreeMode) {
            this.showNameInputModal();
            return; 
        }

        this.processGameEnd();
    }

    showNameInputModal() {
        // 背景を暗く
        const overlay = this.add.rectangle(this.cameras.main.width / 2, this.cameras.main.height / 2, 
            this.cameras.main.width, this.cameras.main.height, 0x000000, 0.7)
            .setDepth(1000)
            .setInteractive();

        // 入力コンテナ（HTML要素風のスタイル）
        const modalX = this.cameras.main.width / 2;
        const modalY = this.cameras.main.height / 2;
        
        const modalBg = this.add.rectangle(modalX, modalY, 320, 220, 0xFFFFFF)
            .setDepth(1001)
            .setStrokeStyle(2, 0xD4A574);

        const titleText = this.add.text(modalX, modalY - 70, 'Name Your Art', {
            fontFamily: 'Arial', fontSize: '24px', color: '#3C2415', fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(1002);

        // HTML入力フォームの作成
        const inputElement = document.createElement('input');
        inputElement.type = 'text';
        inputElement.placeholder = 'My Masterpiece';
        inputElement.style.position = 'absolute';
        inputElement.style.left = '50%';
        inputElement.style.top = '50%';
        inputElement.style.transform = 'translate(-50%, -50%)';
        inputElement.style.width = '200px';
        inputElement.style.height = '40px';
        inputElement.style.fontSize = '20px';
        inputElement.style.padding = '5px';
        inputElement.style.textAlign = 'center';
        inputElement.style.border = '2px solid #D4A574';
        inputElement.style.borderRadius = '5px';
        inputElement.style.zIndex = '10000'; // 最前面に
        document.body.appendChild(inputElement);
        
        // リサイズ対応（簡易）
        const updatePosition = () => {
             // Phaserのcanvas位置に合わせて調整が必要だが、今回は中央固定で簡易実装
        };
        inputElement.focus();

        // OKボタン
        const okBtn = this.add.container(modalX, modalY + 60).setDepth(1002);
        const btnBg = this.add.rectangle(0, 0, 120, 40, 0x7CB342).setInteractive();
        const btnText = this.add.text(0, 0, 'OK', { fontSize: '20px', color: '#FFFFFF' }).setOrigin(0.5);
        okBtn.add([btnBg, btnText]);

        const submitName = () => {
            const name = inputElement.value || 'Untitled Art';
            // クリーンアップ
            document.body.removeChild(inputElement);
            overlay.destroy();
            modalBg.destroy();
            titleText.destroy();
            okBtn.destroy();
            
            // 次へ
            this.processGameEnd(name);
        };

        btnBg.on('pointerdown', submitName);
        
        // Enterキー対応
        inputElement.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                submitName();
            }
        });
    }

    processGameEnd(customName = null) {
        // 結果計算
        const result = this.scoringSystem.calculateFinalScore();
        
        // 触覚フィードバック
        HapticManager.onComplete(result.stars);
        
        // 終了演出後、結果画面へ
        this.tweens.add({
            targets: this.cup,
            scale: 1.1,
            duration: 300,
            yoyo: true,
            onComplete: () => {
                // UIを非表示にしてからスナップショット
                this.timerText.setVisible(false);
                this.instructionText.setVisible(false);
                this.completeButton.setVisible(false);
                this.milkJugButton.setVisible(false);
                if (this.fpsText) this.fpsText.setVisible(false);
                if (this.guideGraphics) this.guideGraphics.setVisible(false);
                
                // ガイドラインのポイントも非表示（デバッグ用）
                // 待機してからスナップショット（描画更新待ち）
                this.time.delayedCall(50, () => {
                    const cup = GameConfig.cup;
                    const margin = 20; // 少し余裕を持たせる
                    const size = (cup.radius * 2) + (margin * 2);
                    const x = cup.x - cup.radius - margin;
                    const y = cup.y - cup.radius - margin;

                    this.game.renderer.snapshotArea(x, y, size, size, (image) => {
                        if (this.textures.exists('result_art')) {
                            this.textures.remove('result_art');
                        }
                        this.textures.addImage('result_art', image);
                        
                        this.time.delayedCall(500, () => {
                            this.scene.start('ResultScene', {
                                result: result,
                                stageId: this.stageId,
                                foamType: this.foamType,
                                customName: customName
                            });
                        });
                    });
                });
            }
        });
    }
}
