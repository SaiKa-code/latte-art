/**
 * ギャラリーシーン
 */
class GalleryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GalleryScene' });
    }

    create() {
        const { width, height } = this.cameras.main;

        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, GameConfig.colors.bgDark);
        
        // ヘッダー
        this.add.text(width / 2, 60, 'GALLERY', {
            fontFamily: 'Arial', fontSize: '32px', color: '#D4A574', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, 100, 'Recent 30 Masterpieces', {
            fontFamily: 'Arial', fontSize: '16px', color: '#888888'
        }).setOrigin(0.5);

        // 戻るボタン
        const backBtn = this.add.container(60, 60);
        const backBg = this.add.circle(0, 0, 40, 0x000000, 0.5); // 背景を追加して押しやすく
        const backText = this.add.text(0, 0, '←', { fontSize: '40px', color: '#FFFFFF' }).setOrigin(0.5);
        backBtn.add([backBg, backText]);
        backBtn.setSize(80, 80);
        backBtn.setInteractive({ useHandCursor: true });
        
        backBtn.on('pointerdown', () => {
            HapticManager.vibrate([10]);
            this.scene.start('TitleScene');
        });

        // コンテンツコンテナ（スクロール用）
        this.contentContainer = this.add.container(0, 140);
        
        // ローディング表示
        this.loadingText = this.add.text(width / 2, height / 2, 'Loading...', {
            fontSize: '24px', color: '#FFFFFF'
        }).setOrigin(0.5);

        // データ取得
        this.loadArts();

        // スクロール処理
        this.input.on('pointermove', (pointer) => {
            if (pointer.isDown) {
                this.contentContainer.y += pointer.velocity.y * 0.1;
                this.constrainScroll();
            }
        });
    }

    constrainScroll() {
        const { height } = this.cameras.main;
        const contentHeight = this.lastContentY || 0;
        const minScroll = height - contentHeight - 100;
        
        if (this.contentContainer.y > 140) this.contentContainer.y = 140;
        if (this.contentContainer.y < minScroll && contentHeight > height) {
            this.contentContainer.y = minScroll;
        }
    }

    async loadArts() {
        if (typeof networkManager === 'undefined') {
            this.loadingText.setText('Error: NetworkManager not found');
            return;
        }

        const arts = await networkManager.getRecentArts(30);
        this.loadingText.destroy();

        if (arts.length === 0) {
            this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'No arts found.', {
                fontSize: '20px', color: '#888888'
            }).setOrigin(0.5);
            return;
        }

        this.displayArts(arts);
    }

    displayArts(arts) {
        const { width } = this.cameras.main;
        const cardHeight = 220;
        const padding = 20;
        let y = 0;

        arts.forEach((art, index) => {
            const card = this.createArtCard(width / 2, y, art, index);
            this.contentContainer.add(card);
            y += cardHeight + padding;
        });

        this.lastContentY = y + 140; // 最後の要素のY位置 + オフセット
    }

    createArtCard(x, y, data, index) {
        const width = 600;
        const height = 200;
        const container = this.add.container(x, y + height / 2);

        // カード背景
        const bg = this.add.rectangle(0, 0, width, height, 0x3C2415).setStrokeStyle(2, 0xD4A574);
        
        // 画像（プレースホルダーまたはロードした画像）
        // 注: Phaserで外部画像を動的にロードするのは少し複雑（CORSなど）。
        // ここでは、DOM要素として画像を表示するか、PhaserのLoaderを使う必要がある。
        // 簡易的にLoaderを使う。
        
        const imageKey = `art_${data.id}`;
        
        // テキスト情報
        const titleText = this.add.text(-width / 2 + 220, -60, data.author || 'Anonymous', {
            fontSize: '24px', color: '#FFFFFF', fontStyle: 'bold'
        });
        
        const scoreText = this.add.text(-width / 2 + 220, -20, `${data.score} pts (${'★'.repeat(data.stars)})`, {
            fontSize: '20px', color: '#FFD700'
        });

        const dateStr = data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleDateString() : '';
        const dateText = this.add.text(width / 2 - 20, 70, dateStr, {
            fontSize: '14px', color: '#888888'
        }).setOrigin(1, 0.5);

        // 画像ロード処理
        this.loadExternalImage(imageKey, data.imageUrl, (key) => {
            if (!this.scene.isActive('GalleryScene')) return; // シーンが変わってたら無視
            const img = this.add.image(-width / 2 + 100, 0, key);
            // アスペクト比維持してフィット
            const scale = 180 / Math.max(img.width, img.height);
            img.setScale(scale);
            container.add(img);
        });

        // プレースホルダー枠
        const placeholder = this.add.rectangle(-width / 2 + 100, 0, 180, 180, 0x000000, 0.5);

        container.add([bg, placeholder, titleText, scoreText, dateText]);

        return container;
    }

    loadExternalImage(key, url, callback) {
        if (this.textures.exists(key)) {
            callback(key);
            return;
        }

        this.load.image(key, url);
        this.load.once(Phaser.Loader.Events.COMPLETE, () => {
            if (this.textures.exists(key)) {
                callback(key);
            }
        });
        this.load.start(); // 動的ロード開始
    }
}
