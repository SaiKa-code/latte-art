/**
 * 泡スプライトクラス
 * 
 * Phase 5.1: 速度ベースのスケール
 * Phase 5.2: ミルクとコーヒーの色混合
 */
class FoamParticle extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, config, speedScale = 1.0) {
        super(scene, x, y, 'foam');
        scene.add.existing(this);
        
        this.config = config;
        this.isStable = false;
        this.birthTime = Date.now();
        this.originalX = x;
        this.originalY = y;
        this.speedScale = speedScale;
        
        // コーヒーとの混合度（0=白、1=コーヒー色）
        this.coffeeBlend = 0;
        
        // 塊効果（Hard用）
        let actualScale = config.initialScale * speedScale;
        let actualMaxScale = config.maxScale * speedScale;
        
        if (config.blobEffect && Math.random() < (config.blobChance || 0)) {
            actualScale *= config.blobScale || 1.3;
            actualMaxScale *= config.blobScale || 1.3;
            this.isBlob = true;
        }
        
        // 初期設定
        this.setScale(actualScale);
        this.setAlpha(config.alpha);
        this.setDepth(10);
        this.actualMaxScale = actualMaxScale;
        
        // 初期色（白）
        this.setTint(0xFFFFFF);
        
        // ドリフト用パラメータ
        this.driftX = (Math.random() - 0.5) * 2 * (config.driftAmount || 0);
        this.driftY = (Math.random() - 0.5) * 2 * (config.driftAmount || 0);
        this.driftSpeed = config.driftSpeed || 0;
        this.driftProgress = 0;
        
        // 拡大アニメーション
        this.expansionTween = scene.tweens.add({
            targets: this,
            scale: actualMaxScale,
            duration: config.expansionDuration,
            ease: config.easing,
            onComplete: () => {
                this.isStable = true;
                this.startSinkEffect();
                this.startBlendEffect();
            }
        });
        
        // ドリフト更新
        if (this.driftSpeed > 0) {
            scene.events.on('update', this.updateDrift, this);
        }
        
        // 色混合更新
        scene.events.on('update', this.updateBlend, this);
    }
    
    /**
     * 沈み込み効果（Soft用）
     */
    startSinkEffect() {
        if (!this.config.sinkEffect) return;
        
        this.scene.time.delayedCall(this.config.sinkDelay || 300, () => {
            if (!this.active) return;
            
            // 沈み込みアニメーション
            this.scene.tweens.add({
                targets: this,
                alpha: this.config.finalAlpha || 0.4,
                scale: (this.config.finalScale || 0.8) * this.actualMaxScale,
                duration: this.config.sinkDuration || 800,
                ease: 'Sine.easeIn'
            });
        });
    }
    
    /**
     * 色混合効果開始
     */
    startBlendEffect() {
        // Softモードでは時間経過でコーヒー色と混合
        if (this.config.sinkEffect) {
            this.blendRate = 0.0005; // 混合速度
        } else {
            this.blendRate = 0.0001; // 他のモードは遅い混合
        }
    }
    
    /**
     * 色混合更新
     */
    updateBlend(time, delta) {
        if (!this.active || !this.isStable) return;
        
        // コーヒーとの混合を徐々に進める
        this.coffeeBlend = Math.min(1, this.coffeeBlend + this.blendRate * delta);
        
        // 色を補間
        const blendedColor = this.lerpColor(0xFFFFFF, 0x8B7355, this.coffeeBlend * 0.3); // 最大30%混合
        this.setTint(blendedColor);
    }
    
    /**
     * 2つの色を補間
     */
    lerpColor(color1, color2, t) {
        const r1 = (color1 >> 16) & 0xFF;
        const g1 = (color1 >> 8) & 0xFF;
        const b1 = color1 & 0xFF;
        
        const r2 = (color2 >> 16) & 0xFF;
        const g2 = (color2 >> 8) & 0xFF;
        const b2 = color2 & 0xFF;
        
        const r = Math.round(r1 + (r2 - r1) * t);
        const g = Math.round(g1 + (g2 - g1) * t);
        const b = Math.round(b1 + (b2 - b1) * t);
        
        return (r << 16) | (g << 8) | b;
    }
    
    /**
     * ドリフト更新（流動性シミュレーション）
     */
    updateDrift() {
        if (!this.active || this.isStable) return;
        
        this.driftProgress += this.driftSpeed;
        if (this.driftProgress > 1) return;
        
        this.x = this.originalX + this.driftX * this.driftProgress;
        this.y = this.originalY + this.driftY * this.driftProgress;
    }
    
    /**
     * リセット（オブジェクトプール用）
     */
    reset(x, y, speedScale = 1.0) {
        this.setPosition(x, y);
        this.originalX = x;
        this.originalY = y;
        this.speedScale = speedScale;
        this.coffeeBlend = 0;
        this.setTint(0xFFFFFF);
        
        // 塊効果チェック
        let actualScale = this.config.initialScale * speedScale;
        let actualMaxScale = this.config.maxScale * speedScale;
        this.isBlob = false;
        
        if (this.config.blobEffect && Math.random() < (this.config.blobChance || 0)) {
            actualScale *= this.config.blobScale || 1.3;
            actualMaxScale *= this.config.blobScale || 1.3;
            this.isBlob = true;
        }
        
        this.setScale(actualScale);
        this.setAlpha(this.config.alpha);
        this.setVisible(true);
        this.setActive(true);
        this.isStable = false;
        this.birthTime = Date.now();
        this.actualMaxScale = actualMaxScale;
        
        // ドリフトリセット
        this.driftX = (Math.random() - 0.5) * 2 * (this.config.driftAmount || 0);
        this.driftY = (Math.random() - 0.5) * 2 * (this.config.driftAmount || 0);
        this.driftProgress = 0;
        
        // 既存のtweenをキャンセル
        if (this.expansionTween) {
            this.expansionTween.stop();
        }
        
        // 再度拡大アニメーション
        this.expansionTween = this.scene.tweens.add({
            targets: this,
            scale: actualMaxScale,
            duration: this.config.expansionDuration,
            ease: this.config.easing,
            onComplete: () => {
                this.isStable = true;
                this.startSinkEffect();
                this.startBlendEffect();
            }
        });
    }
    
    /**
     * 非アクティブ化（プールに戻す）
     */
    deactivate() {
        this.setVisible(false);
        this.setActive(false);
        
        if (this.expansionTween) {
            this.expansionTween.stop();
        }
        
        // イベントリスナー解除
        this.scene.events.off('update', this.updateDrift, this);
        this.scene.events.off('update', this.updateBlend, this);
    }
}
