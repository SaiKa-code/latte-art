# ☕ ゲーム企画・開発仕様書：『ひとふでラテアーティスト』

---

## 1. 企画概要

| 項目                 | 内容                                                           |
| -------------------- | -------------------------------------------------------------- |
| **タイトル**         | ひとふでラテアーティスト                                       |
| **コンセプト**       | 待ち時間の 30 秒で、至高の一杯を。指一本で描くラテアート体験。 |
| **ターゲット**       | 喫茶店で注文待ちのお客様                                       |
| **プラットフォーム** | Web ブラウザ（スマホ対応、インストール不要）                   |
| **プレイ時間**       | 1 プレイ 30 秒〜1 分                                           |

---

## 2. ゲームフロー

### 基本フロー

1. **タイトル画面** → 「Start」ボタンを押す
2. **モード選択** → ミルク（泡）の硬さを選択（Soft / Normal / Hard）
3. **お題表示** → 「ハート」「リーフ」「クマ」などのガイドラインが薄く表示される
4. **プレイ開始**
   - 画面を指でなぞってミルクを注ぐ
   - 一筆書き（指を離したら終了、または制限時間あり）
5. **結果発表** → お手本との一致率で採点（★1〜3）し、コメントを表示

### 【改善】推奨ゲームフロー

```
1. タイトル画面
   └─ 「Start」「フリーモード」「設定」

2. モード選択
   ├─ チャレンジモード → お題選択（初回は3種、クリアでアンロック）
   └─ フリーモード → 自由に描いてシェア

3. 硬さ＆制限時間選択
   └─ Soft/Normal/Hard × 15秒/20秒/30秒

4. プレイ
   └─ 一筆書き（時間切れ or 指を離すと終了）

5. 結果発表
   ├─ ★1〜3 + コメント
   ├─ 「シェア」ボタン
   └─ 「リトライ」「次のお題へ」
```

---

## 3. コア機能仕様：選べる「泡の硬さ」

ユーザーが選んだモードによって、描画されるオブジェクト（泡）の挙動を変化させる。

| モード     | 泡の状態 | ゲーム内パラメーター (擬似物理)                                               | 描き心地                  |
| ---------- | -------- | ----------------------------------------------------------------------------- | ------------------------- |
| **Soft**   | サラサラ | 拡散率：大 / 描画後にスプライトが大きく拡大する。広い面を塗るのに適している。 | 線が太くなりやすい        |
| **Normal** | トロトロ | 拡散率：中 / 適度に広がる。バランス型。                                       | 標準的なラテアートの感覚  |
| **Hard**   | モコモコ | 拡散率：小 / ほとんど広がらない。細かい線を描くのに適している。               | 3D ラテアートのような質感 |

### 【改善】硬さ選択に意味を持たせる

お題ごとに「推奨硬さ」を設定し、それ以外でクリアするとボーナス：

- **ハート** → Soft 推奨（広い面を塗る）
- **リーフ** → Normal 推奨（バランス型）
- **クマ** → Hard 推奨（細かい線）

> 💡 「あえて Hard でハートを描く」＝ 高難易度チャレンジとしてボーナスポイント付与

### 🎓 ラテアートにおける「硬さ」と「書き心地」の基礎知識

ラテアートにおけるミルクの「硬さ」（泡の質感や粘性）と「書き心地」（ポアリングの制御のしやすさ）には密接な関係があります。

ラテアートに最適なのは、「濡れたペンキ」や「溶けたマシュマロ」に例えられる艶のあるマイクロフォームです。この泡の質感が、描画の精度と安定性を左右します。

#### 1. 泡の硬さと注ぎやすさの関係

**泡が硬すぎる場合（ドライフォーム/マクロフォーム）**

スチーム時に空気を取り込みすぎたり、加熱しすぎたりすると泡が硬くなります。

- **書き心地**: 流動性が失われ、ピッチャーからミルクが**「ボテッとした塊」として落ちる**ようになります。
- **仕上がり**: 繊細な線を描くことが困難になり、デザインが**「団子状（blobby）」**になってしまいます。また、泡がクレマの上に混ざらずに乗ってしまうため、コントラストの低い「汚い」仕上がりになりがちです。

**泡が柔らかすぎる場合（薄いミルク）**

空気の導入が不十分な状態です。

- **書き心地**: 液体としての性質が強いため、注いでもエスプレッソの中に沈み込んでしまいます。
- **仕上がり**: デザインが表面に浮き上がってこないか、浮いたとしても**「弱々しく、ぼやけた線（wispy）」**になり、はっきりとした模様になりません。

#### 2. 書き心地を決定する物理的要因

**温度の影響**

ミルクを**60〜65℃（140〜150°F）**の「ゴールデンレンジ」で泡立てると、タンパク質が適切に変性して泡を安定させ、滑らかな書き心地を実現します。70℃（160°F）を超えるとタンパク質が凝固して泡が硬く、弾力を失うため、滑らかなポアリングができなくなります。

**攪拌（テクスチャリング）の効果**

スチーミングの後半でミルクを強力に回転（ボルテックス）させることで、大きな気泡を粉砕し、均一なマイクロフォームを作ります。この**「撹拌」が不十分だと、表面の硬い泡と下の温かいミルクが分離**してしまい、注ぎ始めは液体だけが出て、最後に硬い泡がドサッと落ちるという最悪の書き心地になります。

**乳脂肪分とタンパク質のバランス**

全脂乳（脂質 3.25%程度）は、脂質がタンパク質の膜を補強するため、安定しつつも流動性のある、最も「書き心地」の良い泡を作ることができます。対して無脂肪乳などは、泡自体は非常に硬く安定しやすいですが、重厚な質感が欠けるため複雑なデザインには向きません。

#### 3. 特殊な造形と硬さ

**3D ラテアート**

立体的な造形を目的とする場合は、あえて空気含有率を高めて**「剛性」を持たせた硬いフォーム**を作ります。これは「書く」というより「盛る」作業に適した質感であり、通常のフリーポア（注ぎながら描く）のような滑らかな書き心地とは対極にあります。

#### まとめ

> 理想的なラテアートの「書き心地」は、「液体としての流動性」と「泡としての浮力」が絶妙にバランスした状態で得られます。
>
> 例えるなら、**「硬すぎる泡はホイップクリームで絵を描こうとするようなもの」**で、**「柔らかすぎるミルクは水で水面に絵を描こうとするようなもの」**です。
>
> 最適なマイクロフォームは、キャンバス上を滑るように動く**「濃いめの絵具」**のような、しなやかな操作感を提供してくれます。

---

## 4. 技術実装計画 (Phaser 3)

### 画面構成

| 項目               | 仕様                                                |
| ------------------ | --------------------------------------------------- |
| **解像度**         | スマホ縦持ちを想定（例 720 x 1280）                 |
| **スケールモード** | `Phaser.Scale.FIT` を使用し、全画面にフィットさせる |

### 描画ロジック（重要）

流体シミュレーションは負荷が高いため、「白い円形スプライトのスタンプ」方式を採用する。

1. **Input** → `pointermove` イベントで指の座標を取得
2. **Spawn** → 一定間隔（または移動距離ごと）に「泡スプライト」を生成
3. **Update** → 生成された泡スプライトは、自身のライフタイムに応じて少しずつ拡大（Scale Up）する
   - **Soft**: 急激に拡大して止まる
   - **Hard**: ほとんど拡大しない

### 採点ロジック（簡易版）

- お手本ライン上に「当たり判定ポイント（透明な点）」を多数配置
- 描画された泡が「当たり判定ポイント」と衝突（Overlap）したらスコア加算
- お手本から大きく外れたエリア（禁止エリア）に触れたら減点

### 【改善】採点ロジックの精緻化

採点要素を 3 つに分解：

| 要素               | 配点 | 説明                                   |
| ------------------ | ---- | -------------------------------------- |
| **カバー率**       | 50%  | お手本のどれだけをカバーしたか         |
| **はみ出し減点**   | 30%  | 禁止エリアにどれだけ触れたか           |
| **美しさボーナス** | 20%  | 線の速度の安定性、急な方向転換の少なさ |

---

## 4.5 詳細技術仕様（一流プログラマー視点）

### 1. システムアーキテクチャ

#### シーン構成

```
BootScene        → アセット事前読み込み、設定初期化
  ↓
PreloadScene     → 全アセットロード、プログレスバー表示
  ↓
TitleScene       → タイトル画面、モード選択
  ↓
GameScene        → メインゲームプレイ
  ↓
ResultScene      → 結果表示、シェア機能
```

#### クラス設計

```
src/
├── scenes/
│   ├── BootScene.js
│   ├── PreloadScene.js
│   ├── TitleScene.js
│   ├── GameScene.js
│   └── ResultScene.js
├── objects/
│   ├── FoamParticle.js      # 泡スプライトクラス
│   ├── CoffeeCup.js         # カップオブジェクト
│   └── GuideOverlay.js      # お手本オーバーレイ
├── systems/
│   ├── FoamSimulator.js     # 泡シミュレーション管理
│   ├── ScoringSystem.js     # 採点ロジック
│   └── HapticManager.js     # 触覚フィードバック管理
├── utils/
│   ├── MathUtils.js         # 数学ユーティリティ
│   └── StorageManager.js    # ローカルストレージ管理
└── config/
    ├── GameConfig.js        # ゲーム設定定数
    └── FoamPresets.js       # 泡硬さパラメーター
```

---

### 2. 泡シミュレーション詳細仕様

#### 2.1 泡生成アルゴリズム

**問題**: `pointermove` を直接使うと、高速描画時に泡が疎らになる

**解決策**: 線形補間による補完生成

```javascript
class FoamSimulator {
  constructor(scene, foamConfig) {
    this.scene = scene;
    this.config = foamConfig;
    this.lastPoint = null;
    this.foamPool = []; // オブジェクトプール
    this.activeFoams = [];
  }

  /**
   * 指の移動に応じて泡を生成
   * @param {number} x - 現在のX座標
   * @param {number} y - 現在のY座標
   */
  spawnFoamAlongPath(x, y) {
    if (!this.lastPoint) {
      this.lastPoint = { x, y };
      this.spawnSingleFoam(x, y);
      return;
    }

    // 前回の点から現在の点までの距離を計算
    const dx = x - this.lastPoint.x;
    const dy = y - this.lastPoint.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // SPAWN_INTERVAL ピクセルごとに泡を生成
    const spawnInterval = this.config.spawnInterval; // 例: 8px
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
   * 単一の泡を生成（オブジェクトプール使用）
   */
  spawnSingleFoam(x, y) {
    let foam;
    if (this.foamPool.length > 0) {
      foam = this.foamPool.pop();
      foam.reset(x, y);
    } else {
      foam = new FoamParticle(this.scene, x, y, this.config);
    }
    this.activeFoams.push(foam);
  }
}
```

#### 2.2 泡の拡散アルゴリズム

各泡は生成後、時間経過に伴い拡大する。硬さ（Soft/Normal/Hard）によって挙動が変わる。

```javascript
// FoamPresets.js
const FOAM_PRESETS = {
  soft: {
    initialScale: 0.3,
    maxScale: 1.8, // 大きく広がる
    expansionDuration: 400, // ms
    easing: "Cubic.easeOut", // 急速に広がって止まる
    spawnInterval: 12, // 太い線
    alpha: 0.85,
  },
  normal: {
    initialScale: 0.4,
    maxScale: 1.2,
    expansionDuration: 300,
    easing: "Quad.easeOut",
    spawnInterval: 8,
    alpha: 0.9,
  },
  hard: {
    initialScale: 0.5,
    maxScale: 0.7, // ほぼ広がらない
    expansionDuration: 200,
    easing: "Linear",
    spawnInterval: 5, // 細い線
    alpha: 0.95,
  },
};
```

```javascript
// FoamParticle.js
class FoamParticle extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, config) {
    super(scene, x, y, "foam");
    scene.add.existing(this);

    this.config = config;
    this.setScale(config.initialScale);
    this.setAlpha(config.alpha);
    this.setBlendMode(Phaser.BlendModes.NORMAL);

    // 拡大アニメーション
    scene.tweens.add({
      targets: this,
      scale: config.maxScale,
      duration: config.expansionDuration,
      ease: config.easing,
      onComplete: () => {
        this.isStable = true;
      },
    });
  }
}
```

---

### 3. 採点システム詳細実装

#### 3.1 お手本データ構造

```javascript
// ステージデータ形式
const STAGE_HEART = {
  id: "heart",
  name: "ハート",
  difficulty: 1,
  recommendedFoam: "soft",
  guideImage: "guide_heart",

  // 当たり判定ポイント（正規化座標 0-1）
  hitPoints: [
    { x: 0.5, y: 0.3, weight: 1.0 }, // 中央上
    { x: 0.35, y: 0.45, weight: 1.0 },
    { x: 0.65, y: 0.45, weight: 1.0 },
    // ... 50-100ポイント配置
  ],

  // 禁止エリア（ポリゴン定義）
  forbiddenZones: [
    { type: "circle", x: 0.5, y: 0.8, radius: 0.15 },
    { type: "rect", x: 0, y: 0, width: 0.1, height: 1 },
  ],
};
```

#### 3.2 リアルタイム採点アルゴリズム

```javascript
class ScoringSystem {
  constructor(stageData, cupBounds) {
    this.stageData = stageData;
    this.cupBounds = cupBounds;

    // 当たり判定ポイントの状態管理
    this.hitPointStatus = stageData.hitPoints.map((p) => ({
      ...p,
      hit: false,
      worldX: cupBounds.x + p.x * cupBounds.width,
      worldY: cupBounds.y + p.y * cupBounds.height,
    }));

    this.stats = {
      coveredPoints: 0,
      totalWeight: stageData.hitPoints.reduce((sum, p) => sum + p.weight, 0),
      forbiddenHits: 0,
      velocityVariance: 0,
      directionChanges: 0,
    };

    this.velocityHistory = [];
  }

  /**
   * 泡が生成されるたびに呼び出し
   */
  onFoamSpawned(foam) {
    // カバー率チェック
    this.checkHitPoints(foam);

    // 禁止エリアチェック
    this.checkForbiddenZones(foam);

    // 速度追跡（美しさ計算用）
    this.trackVelocity(foam);
  }

  checkHitPoints(foam) {
    const foamRadius = foam.displayWidth / 2;

    for (const point of this.hitPointStatus) {
      if (point.hit) continue;

      const dist = Phaser.Math.Distance.Between(
        foam.x,
        foam.y,
        point.worldX,
        point.worldY
      );

      if (dist < foamRadius + 5) {
        // 5px の許容誤差
        point.hit = true;
        this.stats.coveredPoints += point.weight;
      }
    }
  }

  checkForbiddenZones(foam) {
    for (const zone of this.stageData.forbiddenZones) {
      if (this.isInsideZone(foam, zone)) {
        this.stats.forbiddenHits++;
        return true;
      }
    }
    return false;
  }

  /**
   * 最終スコア計算（0-100）
   */
  calculateFinalScore() {
    // 1. カバー率 (50%)
    const coverageRatio = this.stats.coveredPoints / this.stats.totalWeight;
    const coverageScore = coverageRatio * 50;

    // 2. はみ出し減点 (30%)
    const maxPenalty = 30;
    const penaltyPerHit = 3;
    const forbiddenPenalty = Math.min(
      this.stats.forbiddenHits * penaltyPerHit,
      maxPenalty
    );
    const forbiddenScore = maxPenalty - forbiddenPenalty;

    // 3. 美しさボーナス (20%)
    const beautyScore = this.calculateBeautyScore();

    const totalScore = Math.round(coverageScore + forbiddenScore + beautyScore);

    return {
      total: Math.max(0, Math.min(100, totalScore)),
      coverage: coverageRatio,
      forbidden: this.stats.forbiddenHits,
      beauty: beautyScore,
      stars: this.scoreToStars(totalScore),
    };
  }

  scoreToStars(score) {
    if (score >= 85) return 3;
    if (score >= 60) return 2;
    return 1;
  }
}
```

---

### 4. パフォーマンス最適化

#### 4.1 オブジェクトプーリング

泡は大量に生成されるため、GC（ガベージコレクション）によるスパイクを防ぐ。

```javascript
// 最大同時表示泡数
const MAX_ACTIVE_FOAMS = 500;

// 古い泡を自動的にリサイクル
update() {
  if (this.activeFoams.length > MAX_ACTIVE_FOAMS) {
    const oldest = this.activeFoams.shift();
    oldest.setVisible(false);
    oldest.setActive(false);
    this.foamPool.push(oldest);
  }
}
```

#### 4.2 描画最適化

```javascript
// RenderTexture を使用して描画済みの泡を焼き付け
class OptimizedFoamRenderer {
  constructor(scene) {
    this.renderTexture = scene.add.renderTexture(0, 0, 720, 720);
    this.pendingFoams = [];
    this.bakeInterval = 100; // 100msごとに焼き付け
  }

  addFoam(foam) {
    this.pendingFoams.push(foam);
  }

  bake() {
    // 安定した泡をRenderTextureに焼き付け
    const stableFoams = this.pendingFoams.filter((f) => f.isStable);

    for (const foam of stableFoams) {
      this.renderTexture.draw(foam, foam.x, foam.y);
      foam.destroy(); // 元のスプライトは削除
    }

    this.pendingFoams = this.pendingFoams.filter((f) => !f.isStable);
  }
}
```

#### 4.3 60FPS 維持のためのベンチマーク指標

| 指標         | 目標値         | 測定方法                |
| ------------ | -------------- | ----------------------- |
| 泡生成       | < 0.5ms/個     | `performance.now()`     |
| 当たり判定   | < 2ms/フレーム | 空間分割で最適化        |
| 同時表示泡数 | 最大 500 個    | オブジェクトプール      |
| メモリ使用量 | < 50MB         | Chrome DevTools         |
| 入力遅延     | < 16ms         | `requestAnimationFrame` |

---

### 5. 入力処理の精度向上

#### 5.1 スムージング処理

高 DPI デバイスでの座標ジッター対策。

```javascript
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
      // 指数移動平均
      this.smoothedX = this.smoothedX + this.factor * (rawX - this.smoothedX);
      this.smoothedY = this.smoothedY + this.factor * (rawY - this.smoothedY);
    }
    return { x: this.smoothedX, y: this.smoothedY };
  }
}
```

#### 5.2 タッチイベントの最適化

```javascript
// デフォルトのタッチ動作を無効化（スクロール防止）
scene.input.on("pointerdown", (pointer) => {
  if (this.isInsideCup(pointer.x, pointer.y)) {
    pointer.event.preventDefault();
  }
});

// Passive Event Listener の制御
// index.html
canvas.addEventListener("touchmove", handler, { passive: false });
```

---

### 6. デバッグ・開発ツール

#### 6.1 デバッグオーバーレイ

```javascript
// GameConfig.js
const DEBUG_MODE = location.hash === "#debug";

if (DEBUG_MODE) {
  // FPSカウンター
  scene.add
    .text(10, 10, "", { fontSize: "12px" })
    .setScrollFactor(0)
    .setDepth(9999);

  // 当たり判定ポイント可視化
  for (const point of hitPoints) {
    scene.add.circle(point.worldX, point.worldY, 3, 0x00ff00, 0.5);
  }

  // 禁止エリア可視化
  for (const zone of forbiddenZones) {
    scene.add.circle(zone.x, zone.y, zone.radius, 0xff0000, 0.3);
  }
}
```

#### 6.2 リプレイ機能（開発用）

```javascript
class ReplayRecorder {
  constructor() {
    this.events = [];
    this.startTime = null;
  }

  record(type, data) {
    if (!this.startTime) this.startTime = Date.now();
    this.events.push({
      t: Date.now() - this.startTime,
      type,
      data,
    });
  }

  export() {
    return JSON.stringify(this.events);
  }

  // リプレイ再生
  async play(events, onEvent) {
    for (const event of events) {
      await this.delay(event.t - (events[events.indexOf(event) - 1]?.t || 0));
      onEvent(event);
    }
  }
}
```

---

## 5. 必要なアセットリスト（素材）

### 画像

- コーヒーカップ（真上視点、中身入）
- ミルクの泡（白いぼかした円、数種類あると良い）
- 背景（木目テーブルなど）
- UI ボタン（Soft, Normal, Hard, Start, Retry）
- お手本ガイド（ハート、リーフなどの線画）

### 音声

- 注ぐ音（コポコポ…）
- 決定音、クリア音
- 環境音（店内のガヤガヤ音、ジャズ BGM）

---

## 6. 開発スケジュール（目安：4 週間）

| Week       | 内容                                         |
| ---------- | -------------------------------------------- |
| **Week 1** | プロトタイプ作成（描画機能、硬さの実装）     |
| **Week 2** | ステージ実装（お手本表示、当たり判定の実装） |
| **Week 3** | UI デザイン、演出強化（パーティクル、SE）    |
| **Week 4** | スマホ実機テスト、調整、QR コード化          |

---

---

# 📊 企画評価レポート

**総合評価：B+ (75 点/100 点)**

> 良い企画の骨格を持っているが、商業的成功には詰めが甘い部分が多い。

---

## ✅ 評価できる点

### 1. 明確なターゲットとシチュエーション

「喫茶店の待ち時間 30 秒」という具体的なユースケースは秀逸。ユーザーの「手持ち無沙汰」という課題を解決している。

### 2. 技術的に現実的な設計

流体シミュレーションを避け、スプライトスタンプ方式を採用したのは正しい判断。4 週間という開発期間も妥当。

### 3. コアメカニクスのシンプルさ

「一筆書き」という制約がゲーム性を生んでおり、直感的に理解できる。

---

## ⚠️ 問題点と改善提案

### 問題 1：リプレイ性が皆無

**現状**: お題は「ハート」「リーフ」「クマ」だけ。3 回プレイしたら飽きる。

**改善案**:

- お題のバリエーション（15 種類以上）
- 「フリーモード」で自由に描いて保存・シェア
- 「本日のお題」（日替わりチャレンジ）
- 難易度別のお題（初級/中級/上級）

---

### 問題 2：「硬さ選択」の意味が薄い

**現状**: 硬さを選ぶメリット・デメリットが不明確。最適解が存在してしまう。

**改善案**: お題ごとに「推奨硬さ」を設定（上記参照）

---

### 問題 3：ゲームオーバー／失敗要素がない

**現状**: ★1 でもクリア扱い。緊張感がない。

**改善案**:

- 制限時間の導入（15 秒/20 秒/30 秒 選択式）
- 一度でも「禁止エリア」に触れたら即失敗モード
- 「パーフェクト（★3）」達成で次のお題アンロック

---

## 🎨 UX デザイン仕様（一流デザイナー視点）

### 1. オンボーディング体験

#### 初回起動時の「ゼロ秒チュートリアル」

チュートリアル画面は作らない。代わりに：

```
1. タイトル画面でカップの上に指アイコンが浮遊
2. 指アイコンがハートを描くアニメーションが自動再生（3秒）
3. 「Start」ボタンが脈動して誘導
→ ユーザーは見ただけでゲーム内容を理解
```

> 💡 **デザイン哲学**: 「説明しない、見せる」

---

### 2. 触覚フィードバック設計

#### バイブレーションパターン（Haptic Feedback）

| アクション           | バイブレーション            | 目的               |
| -------------------- | --------------------------- | ------------------ |
| 描画開始             | 軽い 1 回振動（10ms）       | 「始まった」の合図 |
| お手本ラインに乗った | 連続微振動                  | 正しい軌道の快感   |
| はみ出した           | 短い 2 回振動               | ミスの触覚通知     |
| クリア時             | 長めの振動 → フェードアウト | 達成感の演出       |

```javascript
// 実装例
navigator.vibrate([10]); // 描画開始
navigator.vibrate([5, 5, 5, 5, 5]); // お手本ライン上
navigator.vibrate([30, 20, 30]); // はみ出し
```

---

### 3. マイクロインタラクション

#### カップの「生きている」感

| 状態     | アニメーション                             |
| -------- | ------------------------------------------ |
| 待機中   | コーヒー表面が微かに揺らぐ（PerlinNoise）  |
| 描画中   | 指の圧力でカップがわずかに傾く（±2°）      |
| 泡生成時 | 泡がポコッと浮かび上がる（ease-out-back）  |
| クリア時 | カップ全体が「満足げに」一度沈んで跳ね返る |

#### ボタンの「押し心地」

```
通常 → 押下中 → 離した瞬間
       scale(0.95)   scale(1.05) → scale(1.0)
       shadow減少     shadow増加 → 元に戻る
       色が少し暗く   色が明るく弾ける
```

---

### 4. 視覚的ガイダンスシステム

#### プログレッシブディスクロージャー

```
【初心者】
・ガイドライン: はっきり表示（opacity: 0.6）
・推奨ルート: 矢印で描く順番を示唆

【中級者】（3回クリア後）
・ガイドライン: 薄く表示（opacity: 0.3）
・推奨ルート: 非表示

【上級者】（10回クリア後）
・ガイドライン: 開始時に2秒だけ表示して消える
・「記憶で描く」チャレンジ感
```

---

### 5. 結果画面のエモーショナルデザイン

#### 採点表示のタイミング設計

```
0.0s  画面が少しブラーしてフリーズ
0.3s  カップがズームイン
0.8s  完成したアートが「浮かび上がる」エフェクト
1.5s  ★が1つずつ点灯（効果音付き）
2.5s  コメントがタイプライター風に表示
3.5s  シェアボタンとリトライボタンがフェードイン
```

#### 評価コメントの人間味

| ★   | コメント例（ランダム）                                |
| --- | ----------------------------------------------------- |
| ★★★ | 「バリスタの才能あり！☕」「お店で出せるレベル ✨」   |
| ★★☆ | 「いい感じ！もう一息！」「味は完璧、見た目は…😅」     |
| ★☆☆ | 「個性的！アートに正解はない 💪」「味で勝負しよう！」 |

> 💡 ★1 でもネガティブにしない。全て「次もやりたい」と思わせる言葉選び。

---

### 6. サウンドデザイン

#### 環境音レイヤー構成

```
Layer 1: ベース  → 静かなジャズピアノ（ループ、-20dB）
Layer 2: 環境   → カフェのガヤガヤ、食器の音（-30dB、ランダム再生）
Layer 3: 効果   → ユーザーアクションに反応
```

#### 効果音の「ASMR 感」

| アクション | サウンド                 | 特徴                   |
| ---------- | ------------------------ | ---------------------- |
| 泡を描く   | しゅるしゅる…            | ミルクを注ぐリアルな音 |
| 泡が広がる | ふわっ…                  | 柔らかいエアー感       |
| クリア     | ことっ（カップを置く音） | 落ち着いた達成感       |

---

### 7. カラーシステム

#### ダークモード対応のカラーパレット

```css
:root {
  /* コーヒー系 */
  --espresso: #3c2415;
  --crema: #d4a574;
  --milk-foam: #fff8f0;

  /* UI系 */
  --bg-light: #f5ede4; /* 木目の明るい部分 */
  --bg-dark: #2d2420; /* ダークモード背景 */

  /* アクセント */
  --success: #7cb342; /* 成功時のグリーン */
  --warning: #ffb74d; /* はみ出し時のオレンジ */
}
```

#### 色覚多様性対応

- 成功/失敗を色だけで判断させない
- アイコン＋振動＋サウンドの 3 チャンネルで通知

---

### 8. アニメーションのイージング統一

| 用途          | イージング    | Cubic-Bezier                        |
| ------------- | ------------- | ----------------------------------- |
| UI 要素の出現 | ease-out-back | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| UI 要素の消失 | ease-in       | `cubic-bezier(0.4, 0, 1, 1)`        |
| 泡の拡散      | ease-out-expo | `cubic-bezier(0.16, 1, 0.3, 1)`     |
| ボタンホバー  | ease-out      | `cubic-bezier(0, 0, 0.2, 1)`        |

---

### 9. ローディング体験

#### 「待たせない」デザイン

```
1. 最初に表示するもの（<50KB）を優先ロード
   - タイトルロゴ（SVG）
   - 背景のシンプルなパターン

2. 残りはバックグラウンドでロード
   - ゲーム中の詳細アセット
   - サウンドファイル

3. ローディングインジケーター
   - カップにコーヒーが注がれるアニメーション
   - 進捗に合わせてカップが満たされていく
```

---

### 10. エラー状態の UX

#### グレースフルデグラデーション

| エラー                 | 対処                                           |
| ---------------------- | ---------------------------------------------- |
| 音声再生不可           | 無音で続行、バイブレーションを強化             |
| バイブレーション非対応 | 視覚エフェクトを強化                           |
| 画面回転               | 「縦向きでお楽しみください」をオーバーレイ表示 |
| ブラウザバック         | 確認ダイアログなしで即座にタイトルへ           |

---

## 📝 仕様書として不足している項目

| 不足項目             | 重要度 | 追記すべき内容                               |
| -------------------- | ------ | -------------------------------------------- |
| **エラー処理**       | 高     | ブラウザバック時の挙動、通信切断時の対応     |
| **アクセシビリティ** | 高     | 色覚多様性対応、スクリーンリーダー対応       |
| **分析基盤**         | 中     | どのお題が人気か、離脱ポイントはどこか       |
| **シェア機能**       | 高     | 完成したラテアートを SNS 投稿                |
| **多言語対応**       | 中     | 英語/中国語/韓国語（インバウンド観光客向け） |
| **オフライン対応**   | 低     | Service Worker でキャッシュ                  |

---

## 🎬 演出面の強化提案

- クリア時にカップが揺れて「完成!」の文字がポップ
- ★3 達成時は紙吹雪＋専用 SE
- 描画中、指の軌跡に白い残像（ミルクの流れ）を表示
- 背景のカフェ客が描画終了時にリアクション（拍手、驚き）
- 泡が「ぷるん」と揺れる物理演算（簡易版）

---

## 🏆 優先度順の改善リスト

1. 🔴 **リプレイ性の確保**（お題追加、アンロック要素）
2. 🔴 **シェア機能**（SNS 投稿で自然な拡散）
3. 🟡 **採点ロジックの精緻化**
4. 🟡 **UX マイクロインタラクション実装**
5. 🟢 **演出の強化**

---

_最終更新: 2026-01-06_

```

```
