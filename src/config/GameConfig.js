/**
 * ゲーム設定定数
 */
const GameConfig = {
  // 画面設定
  width: 720,
  height: 1280,

  // カップエリア（中央配置）
  cup: {
    x: 360,
    y: 640,
    radius: 280,
  },

  // ゲーム設定
  game: {
    timeLimit: 20000, // 20秒
    maxFoams: 500,
  },

  // デバッグモード
  debug: location.hash === "#debug",

  // カラーパレット
  colors: {
    espresso: 0x3c2415,
    crema: 0xd4a574,
    milkFoam: 0xfff8f0,
    bgLight: 0xf5ede4,
    bgDark: 0x2d2420,
    success: 0x7cb342,
    warning: 0xffb74d,
  },

  // Firebase設定（ここに設定を記入してください）
  firebaseConfig: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  }
};
