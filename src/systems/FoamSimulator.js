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
    /**
     * 描画中
     * @param {number} x 目標X
     * @param {number} y 目標Y
     * @param {number} dt 経過時間（秒）- GameSceneのupdateから渡される
     */
    updateDrawing(x, y, dt) {
        if (!this.isDrawing) return;
        
        // スムージング適用
        const smoothed = this.smoother.smooth(x, y);
        
        // 速度計算
        const now = Date.now();
        let speed = 0;
        
        if (this.lastPoint && this.lastTime) {
            // 実際の経過時間を使用（フレーム落ち対応）
            const realDt = (now - this.lastTime) / 1000; 
            
            if (realDt > 0) {
                const dx = smoothed.x - this.lastPoint.x;
                const dy = smoothed.y - this.lastPoint.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // 速度計算 (px/秒)
                speed = distance / realDt;
                this.velocityTracker.addSample(speed);
                
                let spawnedCount = 0;
                
                // 移動がある場合、距離ベースでの生成を試みる
                if (distance > 0.5) {
                     spawnedCount = this.spawnFoamAlongPath(smoothed.x, smoothed.y);
                }
                
                // 距離ベースで生成されなかった場合（移動が遅い、または止まっている）、
                // 時間ベースでの生成を行う（注ぎ続ける表現）
                if (spawnedCount > 0) {
                     this.timeAccumulator = 0; // 移動して生成できたら時間蓄積はリセット
                } else {
                     this.spawnFoamStationary(smoothed.x, smoothed.y, dt);
                }
            }
        } else {
            // 初回フレーム
            this.lastPoint = { x: smoothed.x, y: smoothed.y };
            this.lastTime = now;
            // 初回タップ時にも1つ出す
            this.spawnSingleFoam(smoothed.x, smoothed.y);
        }
        
        this.lastTime = now;
        
        // 速度に応じたスケール計算
        // 止まっているときは最低速度扱い
        this.currentSpeedScale = this.calculateSpeedScale();
    }
    
    /**
     * 静止状態での泡生成（時間ベース）
     */
    spawnFoamStationary(x, y, dt) {
        if (!this.timeAccumulator) this.timeAccumulator = 0;
        this.timeAccumulator += dt;
        
        // 速度に応じた間隔変換（止まっているときはゆっくり大きく出る）
        // Base: 100px/s で動いていると仮定した時の間隔
        const assumedSpeed = 100; 
        const intervalDist = this.config.spawnInterval;
        const intervalTime = intervalDist / assumedSpeed; // 秒
        
        while (this.timeAccumulator >= intervalTime) {
            this.spawnSingleFoam(x, y);
            this.timeAccumulator -= intervalTime;
        }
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
            // 初回は確実に1つ出す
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
        
        if (numFoams > 0) {
            for (let i = 1; i <= numFoams; i++) {
                const t = i / numFoams;
                const interpX = this.lastPoint.x + dx * t;
                const interpY = this.lastPoint.y + dy * t;
                this.spawnSingleFoam(interpX, interpY);
            }
            // 実際に描画した位置まで lastPoint を更新
            // 完全に今の位置(x,y)にしてしまうと、余りの距離が無視されるため
            // 最後の生成位置を lastPoint にするのが理想的だが、
            // 簡易的に current に更新し、次回の計算に任せる
            this.lastPoint = { x, y };
        }
        // numFoams === 0 の場合は lastPoint を更新しない（距離を蓄積させる）
        
        return numFoams;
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
