// Expressを読み込む
import express from 'express';
// データベースを操作
import db from './database.js';
// Postbackの検証関数を読み込む
import validatePostback from './validator.js';

// Expressアプリケーションを作成
const app = express();

// JSON形式リクエストボディを解析できるようにする
app.use(express.json());

// Postbackを受け取るPOSTエンドポイント
app.post('/postbacks', (req, res) => {
    // 送信されたJSONデータを取得
    const payload = req.body;

    // 受信日時を取得
    const receivedAt = new Date().toISOString();

    // HTTPメソッドを取得
    const method = req.method;

    // Postbackの検証を実行
    const errors = validatePostback(payload);

    // 検証結果によってステータスを決定
    const status = errors.length === 0 ? 'valid' : 'invalid';

    // Postback本体を保存するSQL
    const insertPostback = db.prepare(`
        INSERT INTO postbacks (received_at, method, payload, status)
        VALUES (?, ?, ?, ?)
    `);

    //　検証エラーを保存するSQL
    const insertError = db.prepare(`
        INSERT INTO postback_errors
        (postback_id, type, severity, parameter, expected, actual, message)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    // Postback本体とエラー情報をまとめて保存する
    const savedPostback = db.transaction(() => {
        // Postbackを保存
        const result = insertPostback.run(
            receivedAt,
            method,
            JSON.stringify(payload),
            status
        );

        // 保存されたPostbackのidを取得
        const postbackId = Number(result.lastInsertRowid);

        // 検証エラーを1件ずつ保存
        for (const error of errors) {
            insertError.run(
                postbackId,
                error.type,
                error.severity,
                error.parameter,
                error.expected,
                JSON.stringify(error.actual),
                error.message
            );
        }

        // PostbackのIDを返す
        return postbackId;
    });

    // トランザクションを実行
    const id = savedPostback();

    // HTTP 201とJSONを返す
    res.status(201).json({
        id,
        received_at: receivedAt,
        method,
        payload,
        status,
        errors
    });
});

// appをデフォルトにエクスポートする
export default app;