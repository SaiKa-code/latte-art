/**
 * ギャラリーシーン (HTML Overlay版)
 */
class GalleryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GalleryScene' });
    }

    create() {
        // Phaser側の描画は最小限（背景のみ）
        const { width, height } = this.cameras.main;
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        
        // HTML UIの構築
        this.createHTMLUI();
    }

    createHTMLUI() {
        // 既存のUIがあれば削除（念のため）
        const existing = document.getElementById('gallery-container');
        if (existing) existing.remove();

        const uiLayer = document.getElementById('ui-layer');
        
        const galleryContainer = document.createElement('div');
        galleryContainer.id = 'gallery-container';
        galleryContainer.className = 'ui-interactive'; // 操作可能にする
        
        // HTML構造
        galleryContainer.innerHTML = `
            <div class="gallery-header">
                <button class="btn-back" id="gallery-back-btn">← Back</button>
                <h2 class="gallery-title">Gallery</h2>
                <div style="width: 60px;"></div> <!-- Spacer for centering -->
            </div>
            <div id="gallery-grid" class="gallery-grid">
                <div class="loader"></div>
            </div>
        `;
        
        uiLayer.appendChild(galleryContainer);
        
        // フェードイン
        setTimeout(() => galleryContainer.classList.add('visible'), 50);

        // イベント設定
        document.getElementById('gallery-back-btn').addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            this.closeGallery(galleryContainer);
        });

        // データ読み込み
        this.loadArts();
    }

    async loadArts() {
        const grid = document.getElementById('gallery-grid');
        
        if (typeof networkManager === 'undefined') {
            grid.innerHTML = '<p style="text-align:center;">Network Error</p>';
            return;
        }

        try {
            const arts = await networkManager.getRecentArts(30);
            
            // ローダー削除
            grid.innerHTML = '';
            
            if (arts.length === 0) {
                grid.innerHTML = '<p style="text-align:center; margin-top: 50px;">No artworks yet.</p>';
                return;
            }

            // カード生成
            arts.forEach((art, index) => {
                const card = document.createElement('div');
                card.className = 'art-card fade-in';
                card.style.animationDelay = `${index * 0.05}s`; // Staggered animation
                
                const dateStr = art.createdAt ? new Date(art.createdAt.seconds * 1000).toLocaleDateString() : '';
                
                card.innerHTML = `
                    <div class="art-image-wrapper">
                        <img src="${art.imageUrl}" class="art-image" loading="lazy" alt="Latte Art">
                    </div>
                    <div class="art-info">
                        <div class="art-author">${art.author || 'Anonymous'}</div>
                        <div class="art-meta">
                            <span class="art-score">★${art.stars} (${art.score}pt)</span>
                            <span>${dateStr}</span>
                        </div>
                    </div>
                `;
                
                grid.appendChild(card);
            });

        } catch (error) {
            console.error(error);
            grid.innerHTML = '<p style="text-align:center;">Failed to load gallery.</p>';
        }
    }

    closeGallery(container) {
        container.classList.remove('visible');
        setTimeout(() => {
            container.remove();
            this.scene.start('TitleScene');
        }, 500); // Wait for transition
    }
    
    // シーンシャットダウン時のクリーンアップ
    shutdown() {
        const existing = document.getElementById('gallery-container');
        if (existing) existing.remove();
    }
}
