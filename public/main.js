// Postbackの受信履歴を取得する
async function fetchPostbacks() {
    const response = await fetch('/postbacks');

    const postbacks = await response.json();

    return postbacks;
}

// 受信履歴を画面に表示する
async function displayPostbacks() {
    const postbacks = await fetchPostbacks();

    const postbackList = document.querySelector('#postback-list');

    // 取得したPostbackを1件ずつ処理する
    for (const postback of postbacks) {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${postback.id}</td>
            <td>${postback.received_at}</td>
            <td>${postback.method}</td>
            <td>${postback.status}</td>
            <td>${postback.errors.length}</td>
        `;

        postbackList.append(row);
    }
}

// 画面表示時に受信履歴を読み込む
displayPostbacks();