// Expressを読み込む
import express from 'express';
// データベースを操作
import db from './database.js';

// Expressアプリケーションを作成
const app = express();

// JSON形式のリクエストボディを解析できるようにする
app.use(express.json());
//      ▲
//      └─express.json()：JSONを解析するミドルウェア

// Postbackを受け取るPOSTエンドポイント
app.post('/postbacks', (req, res) => {
    //                  ▲    ▲
    //                  │    └─クライアントに返すレスポンス
    //                  └─クライアントから届いたリクエスト
    // 送信されたJSONデータをオブジェクトとして格納する
    const payload = req.body;
    //              ▲
    //              └─リクエストボディ
    // 受信日時を取得する
    const receivedAt = new Date().toISOString();
    // HTTPメソッドを取得する
    const method = req.method;
    // Postbackを受信したことを示すreceivedを設定する
    const status = 'received';
    // SQLを準備する
    const stmt = db.prepare(`
        INSERT INTO postbacks (received_at, method, payload, status)
        VALUES (?, ?, ?, ?)
    `);
    // SQLを実行して結果を格納する
    const result = stmt.run(
        receivedAt,
        method,
        // オブジェクトをJSON文字列に変換する
        JSON.stringify(payload),
        status
    );
    // HTTP 201とJSONを返す
    res.status(201).json({
        id: Number(result.lastInsertRowid),
        received_at: receivedAt,
        method,
        payload,
        status
    });
});
// appをデフォルトエクスポートする
export default app;