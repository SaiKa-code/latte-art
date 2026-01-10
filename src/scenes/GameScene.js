/**
 * ゲームシーン - メインプレイ (HTML UI版)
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
        
        // 背景 (Canvas)
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        this.createWoodPattern();
        
        // カップ (Canvas)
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
        
        // HTML UI作成
        this.createHTMLUI();
        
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
            }
        });
    }
    
    isInsideCup(x, y) {
        const dx = x - GameConfig.cup.x;
        const dy = y - GameConfig.cup.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return dist < GameConfig.cup.radius - 30;
    }
    
    createHTMLUI() {
        const uiLayer = document.getElementById('ui-layer');
        
        // 既存クリーンアップ
        const oldUI = document.getElementById('game-ui');
        if (oldUI) oldUI.remove();
        
        const container = document.createElement('div');
        container.id = 'game-ui';
        container.style.position = 'absolute';
        container.style.top = '0';
        container.style.left = '0';
        container.style.width = '100%';
        container.style.height = '100%';
        container.style.pointerEvents = 'none'; // メインコンテナはクリック透過
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.justifyContent = 'space-between'; // Top and Bottom
        container.style.padding = '20px 0'; // Safe area
        
        const stage = StageData[this.stageId];
        const isFreeMode = stage.isFreeMode;
        
        container.innerHTML = `
            <div class="game-hud" style="position:relative; pointer-events:none; z-index:50;">
                <div class="hud-timer" id="timer-display">${isFreeMode ? '∞' : '20.0'}</div>
                <div class="hud-sub">Target: ${stage.name}</div>
                <div class="hud-sub">Foam: ${FoamPresets[this.foamType].label}</div>
            </div>
            
            <button class="btn-milk-jug ${this.showMilkPitcher ? 'active' : ''}" id="btn-jug" title="Toggle Milk Jug" style="position:absolute; top:20px; right:20px; pointer-events:auto; z-index:60;">
                🥛
            </button>
            
            <div class="game-controls" style="position:relative; pointer-events:none; z-index:50; padding-bottom: 20px;">
                <p class="instruction-text" id="instruction-text" style="pointer-events:none;">
                    自由に描いて<br>完成したらボタンを押してね！
                </p>
                <button class="btn-complete" id="btn-complete" style="pointer-events:auto;">FINISH</button>
            </div>
        `;
        
        uiLayer.appendChild(container);
        
        // イベントリスナー (pointerdownへ変更)
        document.getElementById('btn-complete').addEventListener('pointerdown', (e) => {
             e.stopPropagation();
             HapticManager.vibrate([20]);
             this.completeAnimation();
        });
        
        const jugBtn = document.getElementById('btn-jug');
        jugBtn.addEventListener('pointerdown', (e) => {
            e.stopPropagation(); // ゲーム内クリックへの伝播防止
            this.showMilkPitcher = !this.showMilkPitcher;
            this.updateMilkPitcherPosition(); // 位置更新
            jugBtn.classList.toggle('active');
            
            // アニメーション
            jugBtn.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(1.2)' },
                { transform: 'scale(1)' }
            ], { duration: 200 });
        });
        
        this.htmlUI = {
            timer: document.getElementById('timer-display'),
            instruction: document.getElementById('instruction-text'),
            completeBtn: document.getElementById('btn-complete'),
            jugBtn: jugBtn,
            container: container
        };
    }
    
    // ... completeAnimation definition ...

    // Helper to ensure pitcher is visible/hidden correctly
    updateMilkPitcherPosition() {
        const p = this.input.activePointer;
        this.updateMilkPitcher(p.x, p.y, true);
    }

    
    completeAnimation() {
        const btn = this.htmlUI.completeBtn;
        btn.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(0.95)' },
            { transform: 'scale(1)' }
        ], { duration: 100 }).onfinish = () => this.endGame();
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
        if (!StageData[this.stageId].isFreeMode && this.htmlUI) {
            this.timeRemaining -= delta;
            const seconds = Math.max(0, this.timeRemaining / 1000);
            this.htmlUI.timer.textContent = seconds.toFixed(1);
            
            // 残り時間が少ない時の警告色
            if (seconds < 5) {
                this.htmlUI.timer.classList.add('urgent');
            }
            
            // 時間切れ
            if (this.timeRemaining <= 0 && this.hasDrawn) {
                this.endGame();
            }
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
        const uiLayer = document.getElementById('ui-layer');
        // 既存UIを隠す
        this.htmlUI.container.classList.add('hidden');

        const modal = document.createElement('div');
        modal.className = 'scene-container';
        modal.innerHTML = `
            <div class="glass-panel" style="text-align:center;">
                <h2>Name Your Art</h2>
                <input type="text" id="art-name-input" placeholder="My Masterpiece" 
                    style="margin: 20px 0; padding: 10px; font-size: 1.2rem; border-radius: 8px; border: 1px solid #d4a574; background: rgba(255,255,255,0.9); width: 80%; text-align: center;">
                <button class="btn-primary" id="confirm-name-btn">OK</button>
            </div>
        `;
        uiLayer.appendChild(modal);
        
        const input = document.getElementById('art-name-input');
        input.focus();
        
        const submit = () => {
            const name = input.value || 'Untitled Art';
            modal.remove();
            this.processGameEnd(name);
        };
        
        document.getElementById('confirm-name-btn').addEventListener('pointerdown', (e) => {
             e.stopPropagation();
             submit();
        });
        input.addEventListener('keydown', (e) => { if(e.key === 'Enter') submit(); });
    }

    processGameEnd(customName = null) {
        // HTML UI削除
        const ui = document.getElementById('game-ui');
        if (ui) ui.remove();

        // 結果計算
        const result = this.scoringSystem.calculateFinalScore();
        
        // 触覚フィードバック
        HapticManager.onComplete(result.stars);
        
        // カップを強調
        this.tweens.add({
            targets: this.cup,
            scale: 1.1,
            duration: 300,
            yoyo: true,
            onComplete: () => {
                // ガイド非表示
                if (this.guideGraphics) this.guideGraphics.setVisible(false);
                
                // スナップショット撮影
                this.time.delayedCall(100, () => {
                    const cup = GameConfig.cup;
                    const margin = 20; 
                    const size = (cup.radius * 2) + (margin * 2);
                    const x = cup.x - cup.radius - margin;
                    const y = cup.y - cup.radius - margin;

                    this.game.renderer.snapshotArea(x, y, size, size, (image) => {
                        if (this.textures.exists('result_art')) {
                            this.textures.remove('result_art');
                        }
                        this.textures.addImage('result_art', image);
                        
                        this.scene.start('ResultScene', {
                            result: result,
                            stageId: this.stageId,
                            foamType: this.foamType,
                            customName: customName
                        });
                    });
                });
            }
        });
    }
}
