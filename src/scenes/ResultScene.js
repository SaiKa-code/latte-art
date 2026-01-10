/**
 * 結果シーン
 */
class ResultScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ResultScene' });
    }
    
    init(data) {
        this.result = data.result;
        this.stageId = data.stageId;
        this.foamType = data.foamType;
    }
    
    create() {
        const { width, height } = this.cameras.main;
        
        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        
        // ラテアート画像表示
        if (this.textures.exists('result_art')) {
            const art = this.add.image(width / 2, height * 0.72, 'result_art');
            // 画面幅の80%に収まるようにスケール
            const targetWidth = width * 0.8;
            const scale = targetWidth / art.width;
            art.setScale(scale);
            art.setAlpha(0);
            
            // フェードインアニメーション
            this.tweens.add({
                targets: art,
                alpha: 1,
                duration: 500,
                delay: 300
            });
        }
        
        // 結果表示アニメーション
        this.showResult();
    }
    
    createMainArtDisplay() {
        const { width, height } = this.cameras.main;
        
        // コンテナ
        const container = this.add.container(width / 2, height * 0.4);
        container.setAlpha(0);
        container.setScale(0.8);
        
        // ポラロイド風フレーム
        const frameWidth = width * 0.85;
        const frameHeight = frameWidth * 1.2;
        const frame = this.add.rectangle(0, 0, frameWidth, frameHeight, 0xFFFFFF);
        
        // アート画像
        const art = this.add.image(0, -frameHeight * 0.1, 'result_art');
        // アートをフレームに収まるようにスケール（マージン考慮）
        const artSize = frameWidth * 0.9;
        const scale = artSize / art.width; // 幅基準
        art.setScale(scale);
        
        // シャドウ
        // シンプルな影
        const shadow = this.add.rectangle(10, 10, frameWidth, frameHeight, 0x000000, 0.3);
        
        container.add([shadow, frame, art]);
        
        this.tweens.add({
            targets: container,
            alpha: 1,
            scale: 1,
            y: height * 0.4,
            duration: 800,
            ease: 'Back.easeOut'
        });
        
        this.artContainer = container;
    }
    
    showResult() {
        const { width, height } = this.cameras.main;
        const result = this.result;
        
        // 完成テキスト
        const completeText = this.add.text(width / 2, 100, 'Beautiful!', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '56px',
            color: '#FFF8F0',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setAlpha(0);
        
        this.tweens.add({
            targets: completeText,
            alpha: 1,
            scale: { from: 0.5, to: 1 },
            duration: 500,
            ease: 'Back.easeOut'
        });
        
        // 星表示（アートの下）
        this.time.delayedCall(600, () => {
            this.showStars(result.stars);
        });
        
        // スコア（星の下）
        this.time.delayedCall(1200, () => {
            this.showScoreDetails();
        });
        
        // コメント
        this.time.delayedCall(1500, () => {
            this.showComment();
        });
        
        // ボタン
        this.time.delayedCall(1800, () => {
            this.showButtons();
        });
    }
    
    showStars(count) {
        const { width, height } = this.cameras.main;
        const startY = height * 0.18;
        const starSize = 60;
        const spacing = 80;
        const startX = width / 2 - spacing;
        
        for (let i = 0; i < 3; i++) {
            const x = startX + i * spacing;
            const isFilled = i < count;
            
            const star = this.add.text(x, startY, '★', {
                fontSize: `${starSize}px`,
                color: isFilled ? '#FFD700' : '#555555',
                stroke: '#000000',
                strokeThickness: 4
            }).setOrigin(0.5).setAlpha(0).setScale(0);
            
            this.tweens.add({
                targets: star,
                alpha: 1,
                scale: 1,
                duration: 300,
                delay: i * 150,
                ease: 'Back.easeOut'
            });
        }
    }
    
    showScoreDetails() {
        const { width, height } = this.cameras.main;
        const result = this.result;
        const y = height * 0.28;
        
        let scoreString = `${result.total} pts`;
        if (result.isFreeMode) {
            scoreString = 'Free Draw Mode';
        }

        // トータルスコア
        const scoreText = this.add.text(width / 2, y, scoreString, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '48px',
            color: '#D4A574',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setAlpha(0);
        
        this.tweens.add({
            targets: scoreText,
            alpha: 1,
            duration: 400
        });
    }
    
    showComment() {
        const { width, height } = this.cameras.main;
        const result = this.result;
        const y = height * 0.38;
        
        const comments = {
            3: ['Perfect! お店に出せるレベル！✨', 'Genius! 才能の輝きを感じる🎨', 'Masterpiece! 飲むのがもったいない📸'],
            2: ['Great! とっても美味しそう☕', 'Nice! 自慢できる一杯だね👍', 'Good Job! その調子！💪'],
            1: ['Unique! 味のある一杯🎵', 'Good Try! 練習あるのみ！☕', 'Free Style! 芸術は自由だ🎨']
        };
        
        const starComments = comments[result.stars];
        const comment = starComments[Math.floor(Math.random() * starComments.length)];
        
        const commentText = this.add.text(width / 2, y, comment, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '22px',
            color: '#FFF8F0',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setAlpha(0);
        
        this.tweens.add({
            targets: commentText,
            alpha: 1,
            duration: 500
        });
    }
    
    showButtons() {
        const { width, height } = this.cameras.main;
        const y = height * 0.50;
        
        // シェアボタン（メイン）
        this.createMainShareButton(width / 2, y);
        
        // ナビゲーションボタン（下部）
        this.createNavButtons(y + 80);
    }
    
    createMainShareButton(x, y) {
        const container = this.add.container(x, y).setAlpha(0);
        
        // グラデーションっぽいボタン
        const bg = this.add.rectangle(0, 0, 260, 60, 0xE1306C, 1); // インスタカラー的なピンク
        bg.setStrokeStyle(2, 0xFFFFFF, 0.5);
        
        const text = this.add.text(0, 0, '✨ シェアする', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#FFFFFF',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        container.add([bg, text]);
        container.setSize(260, 60);
        container.setInteractive();
        
        container.on('pointerdown', () => {
            HapticManager.vibrate([10]);
            this.showShareModal();
        });
        
        // 登場アニメーション
        this.tweens.add({
            targets: container,
            alpha: 1,
            scale: { from: 0.9, to: 1 },
            duration: 400,
            ease: 'Back.easeOut'
        });
        
        // 脈動アニメーション（登場後）
        this.time.delayedCall(400, () => {
            this.tweens.add({
                targets: container,
                scale: 1.05,
                duration: 600,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
    }
    
    createNavButtons(y) {
        const { width } = this.cameras.main;
        const spacing = 160;
        
        // リトライ
        this.createCircleButton(width / 2 - spacing / 2 - 40, y, '↺', 'Retry', () => {
            this.scene.start('GameScene', { foamType: this.foamType, stageId: this.stageId });
        });
        
        // タイトル
        this.createCircleButton(width / 2 + spacing / 2 + 40, y, '🏠', 'Title', () => {
            this.scene.start('TitleScene');
        });
    }
    
    createCircleButton(x, y, icon, label, callback) {
        const container = this.add.container(x, y).setAlpha(0);
        
        const bg = this.add.circle(0, 0, 30, 0x3C2415);
        bg.setStrokeStyle(2, 0xD4A574);
        
        const iconText = this.add.text(0, 0, icon, { fontSize: '24px', color: '#D4A574' }).setOrigin(0.5);
        const labelText = this.add.text(0, 40, label, { fontSize: '14px', color: '#888888' }).setOrigin(0.5);
        
        container.add([bg, iconText, labelText]);
        container.setSize(60, 60);
        container.setInteractive();
        
        container.on('pointerdown', () => {
            HapticManager.vibrate([10]);
            callback();
        });
        
        this.tweens.add({
            targets: container,
            alpha: 1,
            y: y,
            duration: 300
        });
    }
    
    /**
     * モダンなシェアモーダル
     */
    showShareModal() {
        const { width, height } = this.cameras.main;
        
        // 背景オーバーレイ
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        overlay.setInteractive();
        overlay.setDepth(200);
        
        // モーダルコンテナ
        const modal = this.add.container(width / 2, height / 2 + 50);
        modal.setDepth(201);
        
        // モーダル背景（グラスモーフィズム風）
        const modalBg = this.add.rectangle(0, 0, width * 0.9, 500, 0x2D2420, 0.95);
        modalBg.setStrokeStyle(1, 0xFFFFFF, 0.2);
        
        const title = this.add.text(0, -200, 'SHARE YOUR ART', {
            fontFamily: 'Arial', fontSize: '24px', color: '#FFFFFF', fontStyle: 'bold', letterSpacing: 2
        }).setOrigin(0.5);
        
        modal.add([modalBg, title]);
        
        // ボタン配置グリッド
        const buttons = [
            { label: 'Instagram', icon: '📸', color: 0xE1306C, action: () => this.shareToInstagram() },
            { label: 'X (Twitter)', icon: '𝕏', color: 0x000000, action: () => this.shareToTwitter() },
            { label: 'LINE', icon: '💬', color: 0x00B900, action: () => this.shareToLINE() },
            { label: 'Save Image', icon: '💾', color: 0x333333, action: () => this.shareToInstagram() } // Instaと同じフロー
        ];
        
        buttons.forEach((btn, index) => {
            const row = Math.floor(index / 2);
            const col = index % 2;
            const bx = (col - 0.5) * 160;
            const by = -100 + row * 100;
            
            this.createShareGridButton(modal, bx, by, btn);
        });
        
        // 閉じるボタン
        const closeBtn = this.add.text(0, 180, 'CLOSE', {
            fontSize: '18px', color: '#888888', fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive();
        
        closeBtn.on('pointerdown', () => {
            overlay.destroy();
            modal.destroy();
        });
        
        modal.add(closeBtn);
        
        // アニメーション
        modal.setScale(0.9);
        modal.setAlpha(0);
        this.tweens.add({
            targets: modal,
            scale: 1,
            alpha: 1,
            y: height / 2,
            duration: 300,
            ease: 'Back.easeOut'
        });
    }
    
    createShareGridButton(parent, x, y, config) {
        const container = this.add.container(x, y);
        
        const bg = this.add.rectangle(0, 0, 140, 80, config.color, 1);
        bg.setStrokeStyle(2, 0xFFFFFF, 0.2);
        
        const icon = this.add.text(0, -10, config.icon, { fontSize: '32px' }).setOrigin(0.5);
        const label = this.add.text(0, 25, config.label, { fontSize: '14px', color: '#FFFFFF' }).setOrigin(0.5);
        
        container.add([bg, icon, label]);
        container.setSize(140, 80);
        container.setInteractive();
        
        container.on('pointerdown', () => {
            HapticManager.vibrate([10]);
            config.action();
        });
        
        parent.add(container);
    }
    
    /**
     * Instagram / 画像保存 シェア機能
     */
    shareToInstagram() {
        this.showToast('作成中... Loading...');
        
        // シェア用カードを生成（RenderTexture）
        const { width, height } = this.cameras.main;
        // 正方形のカードを作成 (1080x1080)
        const cardSize = 1080;
        const rt = this.make.renderTexture({ width: cardSize, height: cardSize }, false);
        
        // 背景塗る
        rt.fill(0x2D2420);
        
        // アートを描画
        if (this.textures.exists('result_art')) {
            const artFrame = this.add.image(0, 0, 'result_art').setVisible(false);
            // 比率を維持して中央配置
             const scale = (cardSize * 0.8) / artFrame.width;
            
            // RenderTextureに描画
            rt.draw(artFrame, cardSize / 2, cardSize * 0.45, 1, 1, 0, false); // 中央やや上
            // 周りのフレーム
             const frameSize = artFrame.width * scale; // ここは近似
            
            // テキストロゴなど
             const title = this.add.text(0, 0, 'Latte Art Master', {
                fontFamily: 'Arial', fontSize: '64px', color: '#D4A574', fontStyle: 'bold'
            }).setOrigin(0.5).setVisible(false);
            
             const score = this.add.text(0, 0, `${this.result.total} Points`, {
                fontFamily: 'Arial', fontSize: '56px', color: '#FFFFFF'
            }).setOrigin(0.5).setVisible(false);
            
             const date = new Date().toLocaleDateString();
             const dateText = this.add.text(0, 0, date, {
                fontFamily: 'Arial', fontSize: '32px', color: '#888888'
            }).setOrigin(0.5).setVisible(false);

            // RTに描画
            rt.draw(title, cardSize / 2, 100);
            // 画像（中心に合わせてスケールして描画が必要だが、RT.drawの引数は x, y, alpha, tint...）
            // image自体をスケールさせてからdrawする
            artFrame.setScale(scale);
            rt.draw(artFrame, cardSize/2, cardSize*0.45);
            
            rt.draw(score, cardSize / 2, cardSize * 0.85);
            rt.draw(dateText, cardSize / 2, cardSize * 0.93);
            
            // スナップショット化
            rt.snapshot((image) => {
                // 画像保存/シェア処理
                this.handleImageShare(image);
            });
        }
    }
    
    handleImageShare(image) {
        // Base64 -> Blob
        const base64 = image.src;
        fetch(base64)
            .then(res => res.blob())
            .then(blob => {
                const file = new File([blob], 'latte_art.png', { type: 'image/png' });
                
                // Web Share API (Files support)
                if (navigator.share && navigator.canShare({ files: [file] })) {
                    navigator.share({
                        files: [file],
                        title: 'My Latte Art',
                        text: `Latte Art Score: ${this.result.total}! #LatteArtGame`
                    }).catch(err => console.log('Share error:', err));
                } else {
                    // Fallback: Download
                    const a = document.createElement('a');
                    a.href = base64;
                    a.download = 'latte_art.png';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    this.showToast('Saved to Photos! 📸');
                }
            })
            .catch(err => {
                console.error('Blob creation failed', err);
                this.showToast('Error generating image');
            });
    }
    
    // ... Twitter/LINE (既存ロジック流用) ...
    shareToTwitter() {
        const stage = StageData[this.stageId];
        const stars = '★'.repeat(this.result.stars) + '☆'.repeat(3 - this.result.stars);
        const text = `☕ ラテアート「${stage.name}」を描いたよ！\n${stars} ${this.result.total}点\n\n#ひとふでラテアーティスト #ラテアート`;
        
        // 画像付きシェアを試行
        this.shareWithImage(text, 'twitter');
    }
    
    shareToLINE() {
        const stage = StageData[this.stageId];
        const text = `☕ ラテアート「${stage.name}」 ${this.result.total}点`;
        
        // 画像付きシェアを試行
        this.shareWithImage(text, 'line');
    }
    
    /**
     * 画像付きシェア（共通処理）
     */
    shareWithImage(text, platform) {
        // 画像がない、またはWeb Share API非対応の場合は即座にテキストシェア（ポップアップブロック回避のため同期実行）
        if (!this.textures.exists('result_art') || !navigator.canShare) {
            this.fallbackTextShare(text, platform);
            if (this.textures.exists('result_art')) {
                this.showToast('画像は "Save Image" から保存してね！');
            }
            return;
        }
        
        // ゲームのcanvasから画像を取得
        this.game.renderer.snapshot((image) => {
            fetch(image.src)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], 'latte_art.png', { type: 'image/png' });
                    
                    // Web Share API実行
                    if (navigator.canShare({ files: [file] })) {
                        navigator.share({
                            files: [file],
                            title: 'My Latte Art',
                            text: text
                        }).catch(err => {
                            console.log('Share cancelled or failed:', err);
                            // ここでのフォールバックは非同期後のためブロックされる可能性があるが試行する
                            this.fallbackTextShare(text, platform);
                        });
                    } else {
                        // ファイル共有非対応
                        this.fallbackTextShare(text, platform);
                        this.showToast('画像は "Save Image" から保存してね！');
                    }
                })
                .catch(err => {
                    console.error('Image share failed:', err);
                    this.fallbackTextShare(text, platform);
                });
        });
    }
    
    /**
     * テキストのみのフォールバックシェア
     */
    fallbackTextShare(text, platform) {
        const url = window.location.href;
        if (platform === 'twitter') {
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
        } else if (platform === 'line') {
            window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text + ' ' + url)}`, '_blank');
        }
    }
    
    showToast(message) {
        const { width, height } = this.cameras.main;
        const toast = this.add.container(width/2, height - 150).setDepth(300);
        
        const bg = this.add.rectangle(0, 0, 300, 50, 0x000000, 0.8).setStrokeStyle(1, 0x7CB342);
        const text = this.add.text(0, 0, message, { fontSize: '18px', color: '#FFFFFF' }).setOrigin(0.5);
        
        toast.add([bg, text]);
        
        this.tweens.add({
            targets: toast,
            alpha: 0,
            y: height - 200,
            duration: 1000,
            delay: 2000,
            onComplete: () => toast.destroy()
        });
    }
}
