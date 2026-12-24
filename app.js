// Expressを読み込む
import express from 'express';

// データベースを操作
import db from './database.js';

// Postbackの検証関数を読み込む
import validatePostback from './validator.js';

// Expressアプリケーションを作成
const app = express();

// publicフォルダ内のファイルをブラウザに配信する
app.use(express.static('public'));

// JSON形式リクエストボディを解析できるようにする
app.use(express.json());

// Postbackを受け取るPOSTエンドポイント
app.post('/postbacks', (req, res) => {
    // 送信されたJSONデータを取得
    const payload = req.body; // リクエストのbodyをpayload（変数）に格納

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
        //                   ▲
        //                   └─複数のDB操作をすべて成功させるか、全て取り消させるかと言う単位で管理する
        // Postbackを保存
        const result = insertPostback.run(
            receivedAt,
            method,
            JSON.stringify(payload),
            status
        );

        // 保存されたPostbackのidを取得
        const postbackId = Number(result.lastInsertRowid);
        //                               ▲
        //                               └─最後に追加されたレコードのID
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

// Postbackの受信履歴を取得するGETエンドポイント
app.get('/postbacks', (req, res) => {
    // postbacksテーブルから全レコードを取得
    const postbacks = db.prepare(`
        SELECT * FROM postbacks
    `).all();
    // ▲
    // └─SQLでの検索結果を全て取得する

    // 各Postbacksに紐づくエラー情報を取得
    const getErrors = db.prepare(`
        SELECT * FROM postback_errors
        WHERE postback_id = ?
    `);

    // payloadをJSONオブジェクトに戻し、エラー情報を追加
    const results = postbacks.map(postback => ({
        ...postback,
        payload: JSON.parse(postback.payload),
        errors: getErrors.all(postback.id).map(error => ({
            ...error,
            actual: JSON.parse(error.actual)
        }))
    }));

    // 取得したレコードをJSON形式で返す
    res.status(200).json(results);
});

// appをデフォルトにエクスポートする
export default app;