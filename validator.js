// Postbackの必須パラメータを定義する
const requiredParameters = ['click_id', 'conversion_id'];

// Postbackの検証を行う関数
function validatePostback(payload) {
    // 検証エラーを格納する配列
    const errors = [];

    // 必須パラメーターを一つずつ確認する
    for (const parameter of requiredParameters) {
        // パラメーターが存在しない、または値が空の場合
        if (
            typeof payload[parameter] !== 'string' ||
            payload[parameter].trim() === ''
        ) {
            errors.push({
                type: 'missing_parameter',
                severity: 'error',
                parameter,
                expected: 'non-empty string',
                actual: payload[parameter] ?? null,
                message: `${parameter} is missing or empty`
            });
        }
    }

    // 検証の配列を返す
    return errors;
}

// 検証関数をエクスポートする
export default validatePostback;