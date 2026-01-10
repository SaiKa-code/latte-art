/**
 * 結果シーン (HTML UI版)
 */
class ResultScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ResultScene' });
    }
    
    init(data) {
        this.result = data.result;
        this.stageId = data.stageId;
        this.foamType = data.foamType;
        this.customName = data.customName;
        this.hasPosted = false;
    }
    
    create() {
        const { width, height } = this.cameras.main;
        
        // 背景 (Canvas)
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        
        // ラテアート画像表示 (Canvas側で少し暗くぼかす等の演出用)
        // メイン表示はHTML側で行うため、ここでは背景演出として使用
        if (this.textures.exists('result_art')) {
            const art = this.add.image(width / 2, height * 0.4, 'result_art');
            art.setAlpha(0.2);
            art.setScale(1.5);
            art.setTint(0x555555);
        }
        
        // HTML UI構築
        this.createHTMLUI();
    }
    
    createHTMLUI() {
        const uiLayer = document.getElementById('ui-layer');
        
        const container = document.createElement('div');
        container.id = 'result-ui';
        container.className = 'scene-container';
        
        // データ準備
        const result = this.result;
        const texture = this.textures.get('result_art');
        // Snapshot creates an Image object, so .src contains the data URL
        const artSrc = texture ? texture.getSourceImage().src : '';
        const starsStr = '★'.repeat(result.stars);
        
        let scoreTitle = `${result.total} pts`;
        if (result.isFreeMode) {
            scoreTitle = this.customName || 'Free Draw Mode';
        }

        const comments = {
            3: ['Perfect! お店に出せるレベル！✨', 'Genius! 才能の輝きを感じる🎨'],
            2: ['Great! とっても美味しそう☕', 'Nice! 自慢できる一杯だね👍'],
            1: ['Unique! 味のある一杯🎵', 'Good Try! 練習あるのみ！☕']
        };
        const cList = comments[result.stars] || comments[1];
        const comment = cList[Math.floor(Math.random() * cList.length)];

        container.innerHTML = `
            <div class="result-overlay">
                <div class="result-card">
                    <h2 class="result-header">Beautiful!</h2>
                    
                    <div class="art-frame-container">
                        <div class="art-frame">
                            <img src="${artSrc}">
                        </div>
                    </div>
                    
                    <div class="score-panel">
                        <div class="result-stars">${starsStr}</div>
                        <div class="result-score">${scoreTitle}</div>
                        <p class="result-comment">${comment}</p>
                    </div>
                    
                    <div class="actions-area">
                        <!-- SNS Buttons (Prominent) -->
                        <div class="social-row">
                            <button class="btn-social-icon twitter" id="btn-share-twitter" title="Share on X">
                                𝕏
                            </button>
                            <button class="btn-social-icon line" id="btn-share-line" title="Share on LINE">
                                💬
                            </button>
                            <button class="btn-social-icon instagram" id="btn-share-insta" title="Save Image">
                                📸
                            </button>
                        </div>
                        
                        <!-- Gallery Button (Smaller, below SNS) -->
                        <button class="btn-gallery-small" id="btn-post-gallery">
                            <span style="font-size:1.1rem">🌐</span> Post to Gallery
                        </button>
                        
                        <div class="nav-row">
                            <button class="btn-text-nav" id="btn-retry">
                                <i>↺</i> REPLAY
                            </button>
                            <button class="btn-text-nav" id="btn-title">
                                <i>🏠</i> TITLE
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="toast-container" style="position:fixed; bottom:50px; left:50%; transform:translateX(-50%); pointer-events:none; z-index:100;"></div>
        `;
        
        uiLayer.appendChild(container);
        
        // イベントリスナー
        document.getElementById('btn-post-gallery').addEventListener('pointerdown', (e) => { e.stopPropagation(); this.postToGallery(); });
        document.getElementById('btn-share-twitter').addEventListener('pointerdown', (e) => { e.stopPropagation(); this.shareToTwitter(); });
        document.getElementById('btn-share-line').addEventListener('pointerdown', (e) => { e.stopPropagation(); this.shareToLine(); });
        document.getElementById('btn-share-insta').addEventListener('pointerdown', (e) => { e.stopPropagation(); this.shareToInstagram(); });
        
        document.getElementById('btn-retry').addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            container.remove();
            this.scene.start('GameScene', { foamType: this.foamType, stageId: this.stageId });
        });
        
        document.getElementById('btn-title').addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            container.remove();
            this.scene.start('TitleScene');
        });
    }
    
    async postToGallery() {
        if (this.hasPosted) {
            this.showToast('Already posted! ✨', 'info');
            return;
        }
        
        this.showToast('Posting... 📡', 'info');
        
        const texture = this.textures.get('result_art');
        const canvas = texture.getSourceImage();
        
        canvas.toBlob(async (blob) => {
            if (!blob) {
                this.showToast('Error creating image 😢', 'error');
                return;
            }
            
            try {
                const metadata = {
                    author: this.customName || 'Anonymous',
                    score: this.result.total,
                    stars: this.result.stars,
                    stageId: this.stageId,
                    stageName: StageData[this.stageId].name
                };
                
                await networkManager.postArt(blob, metadata);
                
                this.hasPosted = true;
                this.showToast('Posted Successfully! 🎉');
                HapticManager.vibrate([50, 50]);
                
                // ボタンの状態変更
                const btn = document.getElementById('btn-post-gallery');
                if(btn) {
                    btn.style.opacity = '0.5';
                    btn.innerHTML = '<span>✅</span> Posted';
                }
                
            } catch (error) {
                console.error(error);
                this.showToast('Post failed. Check network? ⚠️', 'error');
            }
        }, 'image/png');
    }
    
    shareToTwitter() {
        const stage = StageData[this.stageId];
        const stars = '★'.repeat(this.result.stars);
        
        let shareTitle = `「${stage.name}」`;
        if (this.customName) shareTitle = `『${this.customName}』`;
        
        const text = `☕ ラテアート${shareTitle}を描いたよ！\n${stars} ${this.result.total}点\n\n#ひとふでラテアーティスト`;
        const url = window.location.href;
        
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
    }

    shareToLine() {
        const stage = StageData[this.stageId];
        const stars = '★'.repeat(this.result.stars);
        
        let shareTitle = `「${stage.name}」`;
        if (this.customName) shareTitle = `『${this.customName}』`;
        
        const text = `☕ ラテアート${shareTitle}を描いたよ！\n${stars} ${this.result.total}点\n#ひとふでラテアーティスト`;
        const url = window.location.href;
        
        // LINE share URL format
        window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
    }
    
    shareToInstagram() {
        // 画像保存（インスタへの直接シェアはWebでは不可なので）
         const texture = this.textures.get('result_art');
         const source = texture.getSourceImage();
         
         const link = document.createElement('a');
         link.download = 'latte_art.png';
         
         if (source instanceof HTMLCanvasElement) {
             link.href = source.toDataURL();
         } else {
             // HTMLImageElementの場合、srcがdataURLになっているはず
             link.href = source.src;
         }
         
         document.body.appendChild(link); // Firefox等での互換性のため追加
         link.click();
         document.body.removeChild(link);
         
         this.showToast('Image Saved! 📸');
    }
    
    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = 'fade-in';
        toast.style.background = 'rgba(0,0,0,0.8)';
        toast.style.color = '#fff';
        toast.style.padding = '10px 20px';
        toast.style.borderRadius = '20px';
        toast.style.marginTop = '10px';
        toast.style.border = '1px solid #7cb342';
        toast.textContent = message;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }
}
