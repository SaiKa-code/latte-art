/**
 * ステージデータ（お題）
 */
const StageData = {
    heart: {
        id: 'heart',
        name: 'ハート',
        difficulty: 1,
        recommendedFoam: 'soft',
        // 当たり判定ポイント（正規化座標 0-1、カップ中心基準）
        hitPoints: generateHeartPoints(),
        // 禁止エリア
        forbiddenZones: []
    },
    leaf: {
        id: 'leaf',
        name: 'リーフ',
        difficulty: 2,
        recommendedFoam: 'normal',
        hitPoints: generateLeafPoints(),
        forbiddenZones: []
    },
    bear: {
        id: 'bear',
        name: 'クマ',
        difficulty: 3,
        recommendedFoam: 'hard',
        hitPoints: generateBearPoints(),
        forbiddenZones: []
    }
};

/**
 * ハートの当たり判定ポイント生成
 */
function generateHeartPoints() {
    const points = [];
    const numPoints = 60;
    
    for (let i = 0; i < numPoints; i++) {
        const t = (i / numPoints) * Math.PI * 2;
        // ハート曲線の数式
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
        
        points.push({
            x: 0.5 + x / 40,  // 正規化（0-1）
            y: 0.5 + y / 40,
            weight: 1.0
        });
    }
    
    return points;
}

/**
 * リーフの当たり判定ポイント生成
 */
function generateLeafPoints() {
    const points = [];
    const numPoints = 50;
    
    // 中心線
    for (let i = 0; i < numPoints; i++) {
        const t = i / numPoints;
        points.push({
            x: 0.5,
            y: 0.2 + t * 0.6,
            weight: 1.0
        });
    }
    
    // 葉の曲線（左右）
    for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 20; i++) {
            const t = i / 20;
            const y = 0.3 + t * 0.4;
            const x = 0.5 + side * Math.sin(t * Math.PI) * 0.2;
            points.push({ x, y, weight: 0.8 });
        }
    }
    
    return points;
}

/**
 * クマの当たり判定ポイント生成
 */
function generateBearPoints() {
    const points = [];
    
    // 顔（円）
    for (let i = 0; i < 30; i++) {
        const t = (i / 30) * Math.PI * 2;
        points.push({
            x: 0.5 + Math.cos(t) * 0.25,
            y: 0.55 + Math.sin(t) * 0.25,
            weight: 1.0
        });
    }
    
    // 耳（左）
    for (let i = 0; i < 15; i++) {
        const t = (i / 15) * Math.PI * 2;
        points.push({
            x: 0.3 + Math.cos(t) * 0.08,
            y: 0.32 + Math.sin(t) * 0.08,
            weight: 1.0
        });
    }
    
    // 耳（右）
    for (let i = 0; i < 15; i++) {
        const t = (i / 15) * Math.PI * 2;
        points.push({
            x: 0.7 + Math.cos(t) * 0.08,
            y: 0.32 + Math.sin(t) * 0.08,
            weight: 1.0
        });
    }
    
    return points;
}
