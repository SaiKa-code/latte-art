/**
 * 泡の硬さプリセット
 * 
 * 【実際のラテアート物理に基づく設計】
 * 
 * Soft（サラサラ）: 空気導入不足の薄いミルク
 *   - エスプレッソに沈み込みやすい（alpha低下、縮小）
 *   - 線がぼやけ、弱々しくなる（wispy）
 *   - 流動性が高く、位置がドリフトする
 * 
 * Normal（トロトロ）: 理想的なマイクロフォーム
 *   - 「濃いめの絵具」のようなしなやかさ
 *   - 流動性と浮力のバランスが完璧
 *   - 滑らかで安定した描画
 * 
 * Hard（モコモコ）: ドライフォーム/マクロフォーム
 *   - 塊として落ちる（chunky/blobby）
 *   - クレマの上に乗り、混ざりにくい
 *   - 立体的だが繊細な線は描きにくい
 */
const FoamPresets = {
    soft: {
        name: 'Soft',
        label: 'サラサラ',
        description: '薄いミルク - 沈みやすく、ぼやけた線になる',
        
        // 初期は大きく見えるが、徐々に沈む（縮小+透明化）
        initialScale: 0.5,
        maxScale: 1.4,           // 広がるが薄い
        expansionDuration: 500,
        easing: 'Cubic.easeOut',
        
        // 沈み込みシミュレーション
        sinkEffect: true,        // 沈み込みアニメーション有効
        sinkDelay: 300,          // 沈み始めるまでの時間
        sinkDuration: 800,       // 沈む時間
        finalAlpha: 0.4,         // 沈んだ後の透明度
        finalScale: 0.8,         // 沈んだ後のスケール
        
        // 描画間隔（広め = 線が途切れやすい）
        spawnInterval: 14,
        alpha: 0.75,
        
        // 位置ドリフト（流動性が高い）
        driftAmount: 3,
        driftSpeed: 0.02
    },
    
    normal: {
        name: 'Normal',
        label: 'トロトロ',
        description: '理想的なマイクロフォーム - 濃いめの絵具のような滑らかさ',
        
        // 安定した拡大、バランスの取れた仕上がり
        initialScale: 0.4,
        maxScale: 1.1,
        expansionDuration: 350,
        easing: 'Quad.easeOut',
        
        // 沈み込みなし
        sinkEffect: false,
        
        // 適度な描画間隔
        spawnInterval: 8,
        alpha: 0.92,
        
        // 最小限のドリフト
        driftAmount: 0.5,
        driftSpeed: 0.01
    },
    
    hard: {
        name: 'Hard',
        label: 'モコモコ',
        description: '硬いフォーム - 塊として落ち、立体的になる',
        
        // 塊として落ちる（ボテッとした感じ）
        initialScale: 0.6,
        maxScale: 0.75,          // ほぼ広がらない
        expansionDuration: 150,
        easing: 'Back.easeOut',  // 弾むような感じ
        
        // 沈み込みなし（クレマの上に乗る）
        sinkEffect: false,
        
        // 狭い描画間隔（密に出る = 塊感）
        spawnInterval: 4,
        alpha: 0.98,
        
        // ドリフトなし（動かない）
        driftAmount: 0,
        driftSpeed: 0,
        
        // 塊効果
        blobEffect: true,        // 塊エフェクト有効
        blobScale: 1.3,          // ランダムで大きい塊が出る
        blobChance: 0.15         // 15%の確率で塊
    }
};
