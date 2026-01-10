/**
 * Firebaseとの通信を管理するクラス
 */
class NetworkManager {
    constructor() {
        this.db = null;
        this.storage = null;
        this.isInitialized = false;
    }

    /**
     * Firebaseの初期化
     */
    init() {
        if (typeof firebase === 'undefined') {
            console.error('Firebase SDK not loaded');
            return;
        }

        if (!GameConfig.firebaseConfig || !GameConfig.firebaseConfig.apiKey) {
            console.warn('Firebase config is missing');
            return;
        }

        if (!firebase.apps.length) {
            firebase.initializeApp(GameConfig.firebaseConfig);
        }

        this.db = firebase.firestore();
        this.storage = firebase.storage();
        this.isInitialized = true;
        console.log('NetworkManager initialized');
    }

    /**
     * 画像とメタデータをアップロード
     * @param {Blob} imageBlob - 画像データ
     * @param {Object} metadata - { author, score, stars, stageId }
     * @returns {Promise<void>}
     */
    async postArt(imageBlob, metadata) {
        if (!this.isInitialized) return null;

        try {
            const timestamp = Date.now();
            const filename = `art_${timestamp}_${Math.floor(Math.random() * 1000)}.png`;
            
            // 1. Storageに画像をアップロード
            const storageRef = this.storage.ref().child('latte_arts/' + filename);
            const snapshot = await storageRef.put(imageBlob);
            const imageUrl = await snapshot.ref.getDownloadURL();

            // 2. Firestoreにデータを保存
            await this.db.collection('posts').add({
                ...metadata,
                imageUrl: imageUrl,
                storageRef: snapshot.ref.fullPath,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            return true;
        } catch (error) {
            console.error('Error posting art:', error);
            throw error;
        }
    }

    /**
     * 最新の作品を取得（最大30件）
     */
    async getRecentArts(limit = 30) {
        if (!this.isInitialized) return [];

        try {
            const snapshot = await this.db.collection('posts')
                .orderBy('createdAt', 'desc')
                .limit(limit)
                .get();

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error getting arts:', error);
            return [];
        }
    }
}

// シングルトンインスタンスを公開
const networkManager = new NetworkManager();
