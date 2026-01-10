/**
 * 採点システム
 */
class ScoringSystem {
    constructor(stageData, cupBounds) {
        this.stageData = stageData;
        this.cupBounds = cupBounds;
        
        // 当たり判定ポイントの状態管理
        this.hitPointStatus = stageData.hitPoints.map(p => ({
            ...p,
            hit: false,
            worldX: cupBounds.x + (p.x - 0.5) * cupBounds.width,
            worldY: cupBounds.y + (p.y - 0.5) * cupBounds.height
        }));
        
        this.stats = {
            coveredPoints: 0,
            totalWeight: stageData.hitPoints.reduce((sum, p) => sum + p.weight, 0),
            forbiddenHits: 0,
            velocities: [],
            lastPosition: null
        };
    }
    
    /**
     * 泡が生成されるたびに呼び出し
     */
    onFoamSpawned(foam) {
        this.checkHitPoints(foam);
        this.checkForbiddenZones(foam);
        this.trackVelocity(foam);
    }
    
    /**
     * 当たり判定ポイントチェック
     */
    checkHitPoints(foam) {
        const foamRadius = foam.displayWidth / 2;
        
        for (const point of this.hitPointStatus) {
            if (point.hit) continue;
            
            const dist = Phaser.Math.Distance.Between(
                foam.x, foam.y, point.worldX, point.worldY
            );
            
            if (dist < foamRadius + 10) {
                point.hit = true;
                this.stats.coveredPoints += point.weight;
                
                // 触覚フィードバック（ライン上）
                HapticManager.vibrate([5]);
            }
        }
    }
    
    /**
     * 禁止エリアチェック
     */
    checkForbiddenZones(foam) {
        for (const zone of this.stageData.forbiddenZones) {
            if (this.isInsideZone(foam, zone)) {
                this.stats.forbiddenHits++;
                HapticManager.vibrate([30, 20, 30]);
                return true;
            }
        }
        return false;
    }
    
    /**
     * ゾーン内判定
     */
    isInsideZone(foam, zone) {
        const worldX = this.cupBounds.x + (zone.x - 0.5) * this.cupBounds.width;
        const worldY = this.cupBounds.y + (zone.y - 0.5) * this.cupBounds.height;
        
        if (zone.type === 'circle') {
            const radius = zone.radius * this.cupBounds.width;
            const dist = Phaser.Math.Distance.Between(foam.x, foam.y, worldX, worldY);
            return dist < radius;
        }
        return false;
    }
    
    /**
     * 速度追跡（美しさ計算用）
     */
    trackVelocity(foam) {
        if (this.stats.lastPosition) {
            const dx = foam.x - this.stats.lastPosition.x;
            const dy = foam.y - this.stats.lastPosition.y;
            const velocity = Math.sqrt(dx * dx + dy * dy);
            this.stats.velocities.push(velocity);
        }
        this.stats.lastPosition = { x: foam.x, y: foam.y };
    }
    
    /**
     * 美しさスコア計算
     */
    calculateBeautyScore() {
        if (this.stats.velocities.length < 2) return 20;
        
        // 速度の分散を計算
        const avg = this.stats.velocities.reduce((a, b) => a + b, 0) / this.stats.velocities.length;
        const variance = this.stats.velocities.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / this.stats.velocities.length;
        
        // 分散が小さいほど高スコア（安定した描画）
        const normalizedVariance = Math.min(variance / 100, 1);
        return Math.round((1 - normalizedVariance) * 20);
    }
    
    /**
     * 最終スコア計算
     */
    calculateFinalScore() {
        // フリーモードの場合
        if (this.stageData.isFreeMode) {
            return {
                total: 0,
                coverage: 0,
                forbidden: 0,
                beauty: 100,
                stars: 3,
                isFreeMode: true
            };
        }

        // 1. カバー率 (50%)
        const coverageRatio = this.stats.coveredPoints / this.stats.totalWeight;
        const coverageScore = coverageRatio * 50;
        
        // 2. はみ出し減点 (30%)
        const maxPenalty = 30;
        const penaltyPerHit = 3;
        const forbiddenPenalty = Math.min(this.stats.forbiddenHits * penaltyPerHit, maxPenalty);
        const forbiddenScore = maxPenalty - forbiddenPenalty;
        
        // 3. 美しさボーナス (20%)
        const beautyScore = this.calculateBeautyScore();
        
        const totalScore = Math.round(coverageScore + forbiddenScore + beautyScore);
        
        return {
            total: Math.max(0, Math.min(100, totalScore)),
            coverage: Math.round(coverageRatio * 100),
            forbidden: this.stats.forbiddenHits,
            beauty: beautyScore,
            stars: this.scoreToStars(totalScore)
        };
    }
    
    /**
     * スコアを星に変換
     */
    scoreToStars(score) {
        if (score >= 85) return 3;
        if (score >= 60) return 2;
        return 1;
    }
    
    /**
     * デバッグ表示用：ヒットポイント取得
     */
    getHitPoints() {
        return this.hitPointStatus;
    }
}
