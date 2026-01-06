/**
 * 泡スプライトクラス
 * 
 * 実際のラテアート物理を再現:
 * - Soft: 沈み込み効果（徐々に透明化・縮小）
 * - Normal: 安定した滑らかな描画
 * - Hard: 塊効果（ボテッとした落ち方）
 */
class FoamParticle extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, config) {
        super(scene, x, y, 'foam');
        scene.add.existing(this);
        
        this.config = config;
        this.isStable = false;
        this.birthTime = Date.now();
        this.originalX = x;
        this.originalY = y;
        
        // 塊効果（Hard用）
        let actualScale = config.initialScale;
        let actualMaxScale = config.maxScale;
        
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
            }
        });
        
        // ドリフト更新
        if (this.driftSpeed > 0) {
            scene.events.on('update', this.updateDrift, this);
        }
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
    reset(x, y) {
        this.setPosition(x, y);
        this.originalX = x;
        this.originalY = y;
        
        // 塊効果チェック
        let actualScale = this.config.initialScale;
        let actualMaxScale = this.config.maxScale;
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
    }
}
