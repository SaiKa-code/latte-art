/**
 * メタボールレンダラー
 * 
 * Phase 5.3: メタボール描画
 * 
 * 複数の泡が自然に融合して滑らかな曲面になる効果を実現。
 * WebGLシェーダーを使用してリアルタイムでメタボールフィールドを計算。
 */
class MetaballRenderer {
    constructor(scene) {
        this.scene = scene;
        this.enabled = true;
        
        // メタボール用のRenderTexture
        this.renderTexture = null;
        this.graphics = null;
        
        // シェーダーが使えない場合のフォールバック
        this.useShader = this.checkWebGLSupport();
        
        this.init();
    }
    
    checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            return !!(canvas.getContext('webgl') || canvas.getContext('webgl2'));
        } catch (e) {
            return false;
        }
    }
    
    init() {
        const { width, height } = this.scene.cameras.main;
        
        // カップ領域のサイズ
        const cupSize = GameConfig.cup.radius * 2;
        
        // RenderTexture作成（カップ領域のみ）
        this.renderTexture = this.scene.add.renderTexture(
            GameConfig.cup.x - GameConfig.cup.radius,
            GameConfig.cup.y - GameConfig.cup.radius,
            cupSize,
            cupSize
        );
        this.renderTexture.setDepth(15);
        this.renderTexture.setOrigin(0, 0);
        
        // 円形マスク用のグラフィックス
        this.createCircularMask();
        
        if (this.useShader) {
            this.initShader();
        }
    }
    
    createCircularMask() {
        // カップの円形マスクを作成
        const mask = this.scene.make.graphics();
        mask.fillStyle(0xffffff);
        mask.fillCircle(
            GameConfig.cup.x,
            GameConfig.cup.y,
            GameConfig.cup.radius - 30
        );
        
        this.renderTexture.setMask(mask.createGeometryMask());
    }
    
    initShader() {
        // Phaser 3でカスタムシェーダーを使用
        // 注: Phaser 3.60+が必要
        
        if (!this.scene.game.renderer.pipelines) {
            this.useShader = false;
            return;
        }
        
        // メタボールシェーダーパイプラインを追加
        try {
            const MetaballPipeline = new Phaser.Renderer.WebGL.Pipelines.PostFXPipeline({
                game: this.scene.game,
                name: 'MetaballPipeline',
                fragShader: this.getMetaballFragmentShader()
            });
            
            this.scene.game.renderer.pipelines.add('MetaballPipeline', MetaballPipeline);
            this.pipeline = MetaballPipeline;
        } catch (e) {
            console.warn('Metaball shader not supported, using fallback', e);
            this.useShader = false;
        }
    }
    
    getMetaballFragmentShader() {
        return `
            precision mediump float;
            
            uniform sampler2D uMainSampler;
            uniform vec2 uResolution;
            uniform float uThreshold;
            
            varying vec2 outTexCoord;
            
            void main() {
                vec4 color = texture2D(uMainSampler, outTexCoord);
                
                // 白色の強度をメタボールフィールドとして使用
                float field = color.r * color.a;
                
                // 閾値でクリップして滑らかなエッジを作成
                float threshold = uThreshold;
                float edge = smoothstep(threshold - 0.1, threshold + 0.1, field);
                
                // クリーム色の泡
                vec3 foamColor = vec3(1.0, 0.98, 0.95);
                
                // エッジにわずかなシャドウ
                vec3 shadowColor = vec3(0.9, 0.85, 0.8);
                vec3 finalColor = mix(shadowColor, foamColor, smoothstep(threshold, threshold + 0.2, field));
                
                gl_FragColor = vec4(finalColor, edge * color.a);
            }
        `;
    }
    
    /**
     * 泡を焼き付け
     */
    bakeFoam(foam) {
        if (!this.enabled || !this.renderTexture) return;
        
        // 泡の位置をRenderTextureのローカル座標に変換
        const localX = foam.x - (GameConfig.cup.x - GameConfig.cup.radius);
        const localY = foam.y - (GameConfig.cup.y - GameConfig.cup.radius);
        
        // 泡を描画
        this.renderTexture.draw(foam, localX, localY);
    }
    
    /**
     * 複数の泡を一度に焼き付け
     */
    bakeMultipleFoams(foams) {
        if (!this.enabled || !this.renderTexture) return;
        
        for (const foam of foams) {
            if (foam.isStable && foam.visible) {
                this.bakeFoam(foam);
            }
        }
    }
    
    /**
     * フォールバック: ソフトブレンド効果
     * シェーダーが使えない場合の代替描画
     */
    renderFallback(foams) {
        if (!this.renderTexture) return;
        
        // 安定した泡のみを焼き付け
        const stableFoams = foams.filter(f => f.isStable && f.visible);
        
        for (const foam of stableFoams) {
            const localX = foam.x - (GameConfig.cup.x - GameConfig.cup.radius);
            const localY = foam.y - (GameConfig.cup.y - GameConfig.cup.radius);
            
            // 泡を描画（ブレンドモードで重なりを表現）
            this.renderTexture.draw(foam, localX, localY);
        }
    }
    
    /**
     * クリア
     */
    clear() {
        if (this.renderTexture) {
            this.renderTexture.clear();
        }
    }
    
    /**
     * 破棄
     */
    destroy() {
        if (this.renderTexture) {
            this.renderTexture.destroy();
        }
    }
}

/**
 * メタボールフィールド計算（CPU版フォールバック）
 * パフォーマンスが必要な場合はWebGLシェーダーを使用
 */
class MetaballField {
    constructor(width, height, cellSize = 4) {
        this.width = width;
        this.height = height;
        this.cellSize = cellSize;
        this.cols = Math.ceil(width / cellSize);
        this.rows = Math.ceil(height / cellSize);
        this.field = new Float32Array(this.cols * this.rows);
    }
    
    /**
     * フィールドをクリア
     */
    clear() {
        this.field.fill(0);
    }
    
    /**
     * 泡を追加してフィールドを更新
     */
    addBall(x, y, radius, strength = 1.0) {
        const cellX = Math.floor(x / this.cellSize);
        const cellY = Math.floor(y / this.cellSize);
        const radiusCells = Math.ceil(radius / this.cellSize) + 2;
        
        for (let dy = -radiusCells; dy <= radiusCells; dy++) {
            for (let dx = -radiusCells; dx <= radiusCells; dx++) {
                const cx = cellX + dx;
                const cy = cellY + dy;
                
                if (cx < 0 || cx >= this.cols || cy < 0 || cy >= this.rows) continue;
                
                const worldX = cx * this.cellSize;
                const worldY = cy * this.cellSize;
                const distSq = (worldX - x) ** 2 + (worldY - y) ** 2;
                
                // メタボール関数: r² / (d² + ε)
                const value = (radius * radius * strength) / (distSq + 1);
                this.field[cy * this.cols + cx] += value;
            }
        }
    }
    
    /**
     * 閾値を超えたセルを取得
     */
    getFilledCells(threshold = 1.0) {
        const cells = [];
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                if (this.field[y * this.cols + x] >= threshold) {
                    cells.push({
                        x: x * this.cellSize,
                        y: y * this.cellSize,
                        value: this.field[y * this.cols + x]
                    });
                }
            }
        }
        return cells;
    }
}
