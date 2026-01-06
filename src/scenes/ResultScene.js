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
                'バリスタの才能あり！☕',
                'お店で出せるレベル✨',
                'パーフェクト！素晴らしい！'
            ],
            2: [
                'いい感じ！もう一息！',
                '味は完璧、見た目は…😅',
                'なかなかの腕前！'
            ],
            1: [
                '個性的！アートに正解はない💪',
                '味で勝負しよう！',
                '次はきっとうまくいく！'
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
        
        // リトライボタン
        this.createButton(width / 2 - 120, 900, 'もう一度', () => {
            this.scene.start('GameScene', {
                foamType: this.foamType,
                stageId: this.stageId
            });
        });
        
        // タイトルへ
        this.createButton(width / 2 + 120, 900, 'タイトル', () => {
            this.scene.start('TitleScene');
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
