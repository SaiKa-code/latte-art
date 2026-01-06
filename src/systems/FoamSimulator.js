/**
 * 泡シミュレーション管理クラス
 */
class FoamSimulator {
    constructor(scene, foamConfig) {
        this.scene = scene;
        this.config = foamConfig;
        this.lastPoint = null;
        this.foamPool = [];
        this.activeFoams = [];
        this.isDrawing = false;
        
        // 入力スムージング
        this.smoother = new InputSmoother(0.3);
    }
    
    /**
     * 描画開始
     */
    startDrawing(x, y) {
        this.isDrawing = true;
        this.lastPoint = null;
        this.smoother.reset();
        this.spawnFoamAlongPath(x, y);
        
        // 触覚フィードバック
        HapticManager.vibrate([10]);
    }
    
    /**
     * 描画中
     */
    updateDrawing(x, y) {
        if (!this.isDrawing) return;
        
        // スムージング適用
        const smoothed = this.smoother.smooth(x, y);
        this.spawnFoamAlongPath(smoothed.x, smoothed.y);
    }
    
    /**
     * 描画終了
     */
    stopDrawing() {
        this.isDrawing = false;
        this.lastPoint = null;
    }
    
    /**
     * 指の移動に応じて泡を生成（線形補間）
     */
    spawnFoamAlongPath(x, y) {
        if (!this.lastPoint) {
            this.lastPoint = { x, y };
            this.spawnSingleFoam(x, y);
            return;
        }
        
        const dx = x - this.lastPoint.x;
        const dy = y - this.lastPoint.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        const spawnInterval = this.config.spawnInterval;
        const numFoams = Math.floor(distance / spawnInterval);
        
        for (let i = 1; i <= numFoams; i++) {
            const t = i / numFoams;
            const interpX = this.lastPoint.x + dx * t;
            const interpY = this.lastPoint.y + dy * t;
            this.spawnSingleFoam(interpX, interpY);
        }
        
        this.lastPoint = { x, y };
    }
    
    /**
     * 単一の泡を生成
     */
    spawnSingleFoam(x, y) {
        // 最大数チェック
        if (this.activeFoams.length >= GameConfig.game.maxFoams) {
            const oldest = this.activeFoams.shift();
            oldest.deactivate();
            this.foamPool.push(oldest);
        }
        
        let foam;
        if (this.foamPool.length > 0) {
            foam = this.foamPool.pop();
            foam.reset(x, y);
        } else {
            foam = new FoamParticle(this.scene, x, y, this.config);
        }
        
        this.activeFoams.push(foam);
        
        // 採点システムに通知
        if (this.scene.scoringSystem) {
            this.scene.scoringSystem.onFoamSpawned(foam);
        }
        
        return foam;
    }
    
    /**
     * 全泡を取得
     */
    getActiveFoams() {
        return this.activeFoams;
    }
    
    /**
     * リセット
     */
    reset() {
        for (const foam of this.activeFoams) {
            foam.deactivate();
            this.foamPool.push(foam);
        }
        this.activeFoams = [];
        this.lastPoint = null;
        this.isDrawing = false;
    }
}

/**
 * 入力スムージングクラス
 */
class InputSmoother {
    constructor(smoothingFactor = 0.3) {
        this.factor = smoothingFactor;
        this.smoothedX = null;
        this.smoothedY = null;
    }
    
    smooth(rawX, rawY) {
        if (this.smoothedX === null) {
            this.smoothedX = rawX;
            this.smoothedY = rawY;
        } else {
            this.smoothedX = this.smoothedX + this.factor * (rawX - this.smoothedX);
            this.smoothedY = this.smoothedY + this.factor * (rawY - this.smoothedY);
        }
        return { x: this.smoothedX, y: this.smoothedY };
    }
    
    reset() {
        this.smoothedX = null;
        this.smoothedY = null;
    }
}
