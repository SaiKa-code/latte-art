/**
 * 触覚フィードバック管理
 */
const HapticManager = {
    /**
     * バイブレーション実行
     * @param {number[]} pattern - バイブレーションパターン
     */
    vibrate(pattern) {
        if ('vibrate' in navigator) {
            try {
                navigator.vibrate(pattern);
            } catch (e) {
                // バイブレーション非対応
            }
        }
    },
    
    /**
     * 描画開始時
     */
    onDrawStart() {
        this.vibrate([10]);
    },
    
    /**
     * ライン上を通過時
     */
    onHitLine() {
        this.vibrate([5]);
    },
    
    /**
     * はみ出し時
     */
    onForbidden() {
        this.vibrate([30, 20, 30]);
    },
    
    /**
     * クリア時
     */
    onComplete(stars) {
        if (stars === 3) {
            this.vibrate([50, 30, 50, 30, 100]);
        } else {
            this.vibrate([50, 30, 50]);
        }
    }
};
