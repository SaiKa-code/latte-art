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
        
        // 結果表示アニメーション
        this.showResult();
    }
    
    showResult() {
        const { width, height } = this.cameras.main;
        const result = this.result;
        
        // 完成テキスト
        const completeText = this.add.text(width / 2, 200, '完成！', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '64px',
            color: '#FFF8F0',
            fontStyle: 'bold'
        }).setOrigin(0.5).setAlpha(0);
        
        this.tweens.add({
            targets: completeText,
            alpha: 1,
            scale: { from: 0.5, to: 1 },
            duration: 500,
            ease: 'Back.easeOut'
        });
        
        // 星表示
        this.time.delayedCall(600, () => {
            this.showStars(result.stars);
        });
        
        // スコア詳細
        this.time.delayedCall(1200, () => {
            this.showScoreDetails();
        });
        
        // コメント
        this.time.delayedCall(1800, () => {
            this.showComment();
        });
        
        // ボタン
        this.time.delayedCall(2200, () => {
            this.showButtons();
        });
    }
    
    showStars(count) {
        const { width } = this.cameras.main;
        const starSize = 80;
        const spacing = 100;
        const startX = width / 2 - spacing;
        
        for (let i = 0; i < 3; i++) {
            const x = startX + i * spacing;
            const isFilled = i < count;
            
            const star = this.add.text(x, 350, '★', {
                fontSize: `${starSize}px`,
                color: isFilled ? '#FFD700' : '#3C2415'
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
        const { width } = this.cameras.main;
        const result = this.result;
        
        // トータルスコア
        const scoreText = this.add.text(width / 2, 480, `${result.total}点`, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '56px',
            color: '#D4A574',
            fontStyle: 'bold'
        }).setOrigin(0.5).setAlpha(0);
        
        this.tweens.add({
            targets: scoreText,
            alpha: 1,
            duration: 400
        });
        
        // 詳細
        const details = [
            `カバー率: ${result.coverage}%`,
            `美しさ: +${result.beauty}点`
        ];
        
        if (result.forbidden > 0) {
            details.push(`はみ出し: -${result.forbidden * 3}点`);
        }
        
        details.forEach((text, i) => {
            const detailText = this.add.text(width / 2, 560 + i * 40, text, {
                fontFamily: 'Arial, sans-serif',
                fontSize: '22px',
                color: '#888888'
            }).setOrigin(0.5).setAlpha(0);
            
            this.tweens.add({
                targets: detailText,
                alpha: 1,
                duration: 300,
                delay: i * 100
            });
        });
    }
    
    showComment() {
        const { width } = this.cameras.main;
        const result = this.result;
        
        const comments = {
            3: [
                'すごい！プロ級の腕前☕✨',
                'カフェでバイトできるかも！',
                '完璧なアート！天才！🎨',
                'インスタ映え間違いなし📸'
            ],
            2: [
                'おいしそう！いい感じ♪',
                'あったかいラテ、召し上がれ☕',
                'なかなかやるね！💪',
                'コツをつかんできた！'
            ],
            1: [
                'これも味があっていいね🎵',
                '世界にひとつだけのアート！',
                '大丈夫、味は最高だよ☕💕',
                'アートは自由！正解なんてない✨',
                '楽しめたならそれが一番！🌟',
                'ユニークで素敵！🎨'
            ]
        };
        
        const starComments = comments[result.stars];
        const comment = starComments[Math.floor(Math.random() * starComments.length)];
        
        const commentText = this.add.text(width / 2, 750, comment, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '28px',
            color: '#FFF8F0'
        }).setOrigin(0.5).setAlpha(0);
        
        this.tweens.add({
            targets: commentText,
            alpha: 1,
            duration: 500
        });
    }
    
    showButtons() {
        const { width } = this.cameras.main;
        
        // シェアボタン
        this.createShareButton(width / 2, 850);
        
        // リトライボタン
        this.createButton(width / 2 - 120, 950, 'もう一度', () => {
            this.scene.start('GameScene', {
                foamType: this.foamType,
                stageId: this.stageId
            });
        });
        
        // タイトルへ
        this.createButton(width / 2 + 120, 950, 'タイトル', () => {
            this.scene.start('TitleScene');
        });
    }
    
    /**
     * シェアボタン作成
     */
    createShareButton(x, y) {
        const container = this.add.container(x, y).setAlpha(0);
        
        // シェアボタン背景
        const bg = this.add.rectangle(0, 0, 280, 60, 0x1DA1F2, 1);
        bg.setStrokeStyle(2, 0xFFFFFF, 0.3);
        
        const text = this.add.text(0, 0, '📤 シェアする', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#FFFFFF',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        container.add([bg, text]);
        container.setSize(280, 60);
        container.setInteractive();
        container.setDepth(50);
        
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
            HapticManager.vibrate([10]);
            this.showShareOptions();
        });
        
        this.tweens.add({
            targets: container,
            alpha: 1,
            duration: 400,
            ease: 'Back.easeOut'
        });
    }
    
    /**
     * シェアオプション表示
     */
    showShareOptions() {
        const { width, height } = this.cameras.main;
        
        // オーバーレイ
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
        overlay.setDepth(100);
        overlay.setInteractive();
        
        // シェアパネル
        const panel = this.add.container(width / 2, height / 2);
        panel.setDepth(101);
        
        const panelBg = this.add.rectangle(0, 0, 350, 300, 0x2D2420, 1);
        panelBg.setStrokeStyle(3, 0xD4A574);
        
        const title = this.add.text(0, -110, 'シェア先を選択', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#FFF8F0',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        panel.add([panelBg, title]);
        
        // シェアボタン
        const shareButtons = [
            { label: '𝕏 でシェア', color: 0x000000, action: () => this.shareToTwitter() },
            { label: 'LINE でシェア', color: 0x00B900, action: () => this.shareToLINE() },
            { label: '📋 リンクをコピー', color: 0x666666, action: () => this.copyLink() }
        ];
        
        shareButtons.forEach((btn, index) => {
            const y = -40 + index * 70;
            const btnContainer = this.add.container(0, y);
            
            const btnBg = this.add.rectangle(0, 0, 280, 55, btn.color, 1);
            btnBg.setStrokeStyle(2, 0xFFFFFF, 0.3);
            
            const btnText = this.add.text(0, 0, btn.label, {
                fontFamily: 'Arial, sans-serif',
                fontSize: '20px',
                color: '#FFFFFF',
                fontStyle: 'bold'
            }).setOrigin(0.5);
            
            btnContainer.add([btnBg, btnText]);
            btnContainer.setSize(280, 55);
            btnContainer.setInteractive();
            
            btnContainer.on('pointerdown', () => {
                HapticManager.vibrate([10]);
                btn.action();
                overlay.destroy();
                panel.destroy();
            });
            
            panel.add(btnContainer);
        });
        
        // 閉じるボタン
        const closeBtn = this.add.text(150, -130, '✕', {
            fontSize: '28px',
            color: '#888888'
        }).setOrigin(0.5).setInteractive();
        
        closeBtn.on('pointerdown', () => {
            overlay.destroy();
            panel.destroy();
        });
        
        panel.add(closeBtn);
        
        // アニメーション
        panel.setScale(0.8);
        panel.setAlpha(0);
        this.tweens.add({
            targets: panel,
            scale: 1,
            alpha: 1,
            duration: 200,
            ease: 'Back.easeOut'
        });
    }
    
    /**
     * Twitterでシェア
     */
    shareToTwitter() {
        const stage = StageData[this.stageId];
        const stars = '★'.repeat(this.result.stars) + '☆'.repeat(3 - this.result.stars);
        const text = `☕ ラテアート「${stage.name}」を描いたよ！\n${stars} ${this.result.total}点\n\n#ひとふでラテアーティスト #ラテアート`;
        const url = window.location.href;
        
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        window.open(twitterUrl, '_blank');
    }
    
    /**
     * LINEでシェア
     */
    shareToLINE() {
        const stage = StageData[this.stageId];
        const stars = '★'.repeat(this.result.stars) + '☆'.repeat(3 - this.result.stars);
        const text = `☕ ラテアート「${stage.name}」を描いたよ！ ${stars} ${this.result.total}点 ${window.location.href}`;
        
        const lineUrl = `https://line.me/R/msg/text/?${encodeURIComponent(text)}`;
        window.open(lineUrl, '_blank');
    }
    
    /**
     * リンクをコピー
     */
    async copyLink() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            this.showCopyToast();
        } catch (e) {
            // フォールバック
            const textarea = document.createElement('textarea');
            textarea.value = window.location.href;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            this.showCopyToast();
        }
    }
    
    /**
     * コピー完了トースト
     */
    showCopyToast() {
        const { width } = this.cameras.main;
        
        const toast = this.add.text(width / 2, 1100, '✓ コピーしました！', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '20px',
            color: '#7CB342',
            backgroundColor: '#2D2420',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setDepth(200);
        
        this.tweens.add({
            targets: toast,
            alpha: 0,
            y: 1050,
            duration: 1500,
            delay: 1000,
            onComplete: () => toast.destroy()
        });
    }
    
    createButton(x, y, label, callback) {
        const container = this.add.container(x, y).setAlpha(0);
        
        const bg = this.add.rectangle(0, 0, 200, 60, 0xD4A574, 1);
        bg.setStrokeStyle(2, 0xFFFFFF, 0.3);
        
        const text = this.add.text(0, 0, label, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '24px',
            color: '#3C2415',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        container.add([bg, text]);
        container.setSize(200, 60);
        container.setInteractive();
        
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
            HapticManager.vibrate([10]);
            callback();
        });
        
        this.tweens.add({
            targets: container,
            alpha: 1,
            y: y,
            duration: 400,
            ease: 'Back.easeOut'
        });
        
        return container;
    }
}
