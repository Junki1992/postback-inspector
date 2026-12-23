// better-sqlite3からデータベース操作用のクラスを読み込む
import Database from 'better-sqlite3';
// Databaseクラスをインスタンス化してデータベースに接続する
const db = new Database('postback-inspector.db');

// postbacksテーブルを作成
db.exec(`
    CREATE TABLE IF NOT EXISTS postbacks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        received_at TEXT NOT NULL,
        method TEXT NOT NULL,
        payload TEXT NOT NULL,
        status TEXT NOT NULL
    );
`);

// postback_errorsテーブルを作成
db.exec(`
    CREATE TABLE IF NOT EXISTS postback_errors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        postback_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        severity TEXT NOT NULL,
        parameter TEXT,
        expected TEXT,
        actual TEXT,
        message TEXT NOT NULL,
        /* postbacksテーブルのidを参照する外部キー制約 */
        FOREIGN KEY (postback_id) REFERENCES postbacks(id)
    );
`);

// SQLiteの外部キー制約を有効にする
db.pragma('foreign_keys = ON');

// dbオブジェクトをデフォルトエクスポートする（他のファイルから同じdbオブジェクトを利用できるようにする）
export default db;