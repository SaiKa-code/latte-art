/**
 * 泡シミュレーション管理クラス
 * 
 * Phase 5.1: 注ぎ速度による線の太さ変化
 * Phase 5.2: ミルクとコーヒーの色混合
 */
class FoamSimulator {
    constructor(scene, foamConfig) {
        this.scene = scene;
        this.config = foamConfig;
        this.lastPoint = null;
        this.lastTime = null;
        this.foamPool = [];
        this.activeFoams = [];
        this.isDrawing = false;
        
        // 入力スムージング
        this.smoother = new InputSmoother(0.3);
        
        // 速度追跡
        this.velocityTracker = new VelocityTracker();
        
        // 現在の速度ベースのスケール乗数
        this.currentSpeedScale = 1.0;
    }
    
    /**
     * 描画開始
     */
    startDrawing(x, y) {
        this.isDrawing = true;
        this.lastPoint = null;
        this.lastTime = Date.now();
        this.smoother.reset();
        this.velocityTracker.reset();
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
        
        // 速度計算
        const now = Date.now();
        if (this.lastPoint && this.lastTime) {
            const dt = (now - this.lastTime) / 1000; // 秒
            if (dt > 0) {
                const dx = smoothed.x - this.lastPoint.x;
                const dy = smoothed.y - this.lastPoint.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const speed = distance / dt; // px/秒
                this.velocityTracker.addSample(speed);
            }
        }
        this.lastTime = now;
        
        // 速度に応じたスケール計算
        this.currentSpeedScale = this.calculateSpeedScale();
        
        this.spawnFoamAlongPath(smoothed.x, smoothed.y);
    }
    
    /**
     * 速度からスケール乗数を計算
     * - 遅い動き（じっくり注ぐ）→ 大きい泡（面を塗る）
     * - 速い動き（素早く注ぐ）→ 小さい泡（細い線）
     */
    calculateSpeedScale() {
        const avgSpeed = this.velocityTracker.getAverageSpeed();
        
        // 速度範囲: 0-1000 px/秒を想定
        // 遅い: 0-200 → スケール 1.5
        // 普通: 200-500 → スケール 1.0
        // 速い: 500+ → スケール 0.5
        
        const minSpeed = 100;
        const maxSpeed = 800;
        const minScale = 0.4;  // 速い時
        const maxScale = 1.6;  // 遅い時
        
        // 速度を0-1に正規化（逆転: 速いほど小さい値）
        const normalized = Math.max(0, Math.min(1, (avgSpeed - minSpeed) / (maxSpeed - minSpeed)));
        
        // 線形補間（速いほど小さいスケール）
        const scale = maxScale - normalized * (maxScale - minScale);
        
        return scale;
    }
    
    /**
     * 描画終了
     */
    stopDrawing() {
        this.isDrawing = false;
        this.lastPoint = null;
        this.lastTime = null;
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
        
        // 速度に応じてスポーン間隔も調整
        const baseInterval = this.config.spawnInterval;
        const adjustedInterval = baseInterval / Math.max(0.5, this.currentSpeedScale);
        
        const numFoams = Math.floor(distance / adjustedInterval);
        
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
            foam.reset(x, y, this.currentSpeedScale);
        } else {
            foam = new FoamParticle(this.scene, x, y, this.config, this.currentSpeedScale);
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
        this.lastTime = null;
        this.isDrawing = false;
        this.velocityTracker.reset();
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

/**
 * 速度追跡クラス
 * 直近N個のサンプルから平均速度を計算
 */
class VelocityTracker {
    constructor(sampleCount = 5) {
        this.sampleCount = sampleCount;
        this.samples = [];
    }
    
    addSample(speed) {
        this.samples.push(speed);
        if (this.samples.length > this.sampleCount) {
            this.samples.shift();
        }
    }
    
    getAverageSpeed() {
        if (this.samples.length === 0) return 300; // デフォルト速度
        return this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    }
    
    reset() {
        this.samples = [];
    }
}
