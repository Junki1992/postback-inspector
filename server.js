// Expressアプリケーションを読み込む
import app from './app.js';

// サーバーのポート番号を設定する
const PORT = 3000;

// EXPRESSサーバーを起動する
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});