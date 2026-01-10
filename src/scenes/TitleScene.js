/**
 * タイトルシーン (HTML UI版)
 */
class TitleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TitleScene' });
        this.selectedFoam = 'normal';
        this.selectedStage = 'heart';
    }
    
    create() {
        const { width, height } = this.cameras.main;
        
        // 背景 (Canvas)
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        
        // 木目パターン (Canvas)
        for (let i = 0; i < 20; i++) {
            const y = i * (height / 20);
            const alpha = 0.03 + Math.random() * 0.02;
            this.add.rectangle(width / 2, y, width, 2, 0xD4A574, alpha);
        }
        
        // アセットとして画像を使用するボタンのプレロードなどは不要になったため、HTML構築へ
        this.createHTMLUI();
    }
    
    createHTMLUI() {
        // UIレイヤー取得
        const uiLayer = document.getElementById('ui-layer');
        
        // 既存コンテナのクリーンアップ
        const oldContainer = document.getElementById('title-ui');
        if (oldContainer) oldContainer.remove();
        
        // メインコンテナ
        // Create main container with proper ID and classes
        const container = document.createElement('div');
        container.id = 'title-ui';
        container.className = 'scene-container';
        
        // Inline styles to ensure flex behavior works immediately without relying solely on external CSS loading timing
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.height = '100%';
        container.style.justifyContent = 'space-evenly';
        container.style.width = '100%';
        
        container.innerHTML = `
            <div class="title-display">
                <span class="title-icon">☕</span>
                <span class="title-main">Latte Artist</span>
            </div>
            
            <div class="glass-panel">
                <span class="section-label">SELECT STAGE</span>
                <div class="selection-grid" id="stage-grid">
                    <!-- Stages will be injected here -->
                </div>

                <span class="section-label">FOAM TYPE</span>
                <div class="selection-grid" id="foam-grid">
                    <!-- Foams will be injected here -->
                </div>
            </div>
            
            <div class="title-controls">
                <button class="btn-primary" id="start-btn">START</button>
                <button class="btn-secondary" id="gallery-btn">Gallery</button>
            </div>
        `;
        
        uiLayer.appendChild(container);
        
        // ステージ選択肢の生成
        this.renderStages();
        
        // 泡選択肢の生成
        this.renderFoams();
        
        // イベントリスナー (Mobile: pointerdown recommended)
        document.getElementById('start-btn').addEventListener('pointerdown', (e) => {
            e.stopPropagation(); // Phaserへの伝播防止
            this.startGame();
        });
        document.getElementById('gallery-btn').addEventListener('pointerdown', (e) => {
             e.stopPropagation();
             this.openGallery();
        });
        
        // 初期状態更新
        this.updateSelectionUI();
    }
    
    renderStages() {
        const grid = document.getElementById('stage-grid');
        const stages = [
            { id: 'heart', emoji: '❤️', label: 'Heart' },
            { id: 'leaf', emoji: '🌿', label: 'Leaf' },
            { id: 'bear', emoji: '🐻', label: 'Bear' },
            { id: 'free', emoji: '🎨', label: 'Free' }
        ];
        
        stages.forEach(stage => {
            const el = document.createElement('div');
            el.className = 'select-item';
            el.dataset.id = stage.id;
            el.innerHTML = `<span class="item-icon">${stage.emoji}</span><span class="item-label">${stage.label}</span>`;
            // onclick -> onpointerdown
            el.addEventListener('pointerdown', (e) => {
                e.stopPropagation();
                this.selectedStage = stage.id;
                this.updateSelectionUI();
                HapticManager.vibrate([10]);
            });
            grid.appendChild(el);
        });
    }
    
    renderFoams() {
        const grid = document.getElementById('foam-grid');
        const foams = ['soft', 'normal', 'hard'];
        
        foams.forEach(foamId => {
            const preset = FoamPresets[foamId];
            const el = document.createElement('div');
            el.className = 'select-item';
            el.dataset.id = foamId;
            el.innerHTML = `<span class="item-label" style="font-weight:bold">${preset.name}</span><span class="item-label" style="font-size:0.8rem">${preset.label}</span>`;
            el.addEventListener('pointerdown', (e) => {
                e.stopPropagation();
                this.selectedFoam = foamId;
                this.updateSelectionUI();
                HapticManager.vibrate([10]);
            });
            grid.appendChild(el);
        });
    }
    
    updateSelectionUI() {
        // ステージ選択状態
        document.querySelectorAll('#stage-grid .select-item').forEach(el => {
            if (el.dataset.id === this.selectedStage) el.classList.add('selected');
            else el.classList.remove('selected');
        });
        
        // 泡選択状態
        document.querySelectorAll('#foam-grid .select-item').forEach(el => {
            if (el.dataset.id === this.selectedFoam) el.classList.add('selected');
            else el.classList.remove('selected');
        });
        

    }
    
    startGame() {
        HapticManager.vibrate([20]);
        
        // UIをフェードアウト
        const ui = document.getElementById('title-ui');
        if (ui) ui.classList.add('hidden');
        
        // フェードアウト後にシーン遷移
        this.time.delayedCall(500, () => {
             if (ui) ui.remove();
             this.scene.start('GameScene', {
                foamType: this.selectedFoam,
                stageId: this.selectedStage
            });
        });
    }
    
    openGallery() {
        const ui = document.getElementById('title-ui');
        if (ui) ui.classList.add('hidden');
        
        this.time.delayedCall(300, () => {
             if (ui) ui.remove();
             this.scene.start('GalleryScene');
        });
    }
}
