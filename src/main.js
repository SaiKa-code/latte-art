/**
 * メインエントリーポイント
 */
window.onload = () => {
    const config = {
        type: Phaser.AUTO,
        width: GameConfig.width,
        height: GameConfig.height,
        parent: 'game-container',
        backgroundColor: GameConfig.colors.bgDark,
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
        },
        scene: [
            BootScene,
            PreloadScene,
            TitleScene,
            GameScene,
            ResultScene,
            GalleryScene
        ],
        input: {
            activePointers: 1
        },
        render: {
            antialias: true,
            pixelArt: false
        }
    };
    
    const game = new Phaser.Game(config);
    
    // 画面回転警告
    window.addEventListener('orientationchange', () => {
        if (window.orientation === 90 || window.orientation === -90) {
            console.log('縦向きでお楽しみください');
        }
    });
};
