# よいどれ横丁

20人までの匿名忘年会アプリ。Node.js の単一プロセスが座席、チャット、ゲーム、リアクションを同期します。音声は LiveKit SFU が転送します。ブラウザは自分の音声を1本だけ送信します。

## Render に公開する

1. LiveKit Cloud で専用プロジェクトを作成し、WebSocket URL と API キー、シークレットを用意します。
2. Render の New → Blueprint からこの GitHub リポジトリの feature/bonenkai-livekit ブランチを選び、Blueprint Path を bonenkai/render.yaml にします。既存の静的サイトはそのまま利用できます。
3. LIVEKIT_URL（wss:// で始まる URL）、LIVEKIT_API_KEY、LIVEKIT_API_SECRET を Render の環境変数に登録します。GitHub やブラウザにシークレットを保存しないでください。
4. デプロイ後に /healthz が ok を返すことを確認します。公開 URL で入室し、招待リンクを別の端末で開き、マイクを許可して双方で声が聞こえるか確認します。

Blueprint はシンガポールの Free インスタンスを指定しています。アイドル時には停止することがあります。Web Service を手動作成する場合は Root Directory を bonenkai、Build Command を npm ci --omit=dev、Start Command を npm start に設定します。ブランチを変える場合は render.yaml の branch も更新します。

## 運用上の注意

- リンクを知っている人は入室できます。入室時にアバターを選び、任意のニックネームを入力します。実名やアカウントは不要です。
- 現在の参加者に限り、サーバーが部屋とユーザーを指定した短期トークンを送ります。許可する送信元はマイクだけです。マイクは初期状態でオフです。音声を録音する機能はありません。
- 部屋はメモリ上で管理し、履歴は直近60件です。最後の人の退室やサーバー再起動で消えます。複数インスタンスに分散しないでください。会の途中の再デプロイを避けてください。
- 公開 URL から誰でも部屋を作れます。招待リンクを公開せず、運用時は LiveKit の使用量とプラン上限を確認してください。部屋の識別子は WebSocket のアクセスログに残る可能性があります。

## 開発と検証

Node.js 24 を用意し、このディレクトリで npm ci を実行します。上記3変数を設定して npm start で起動します。既定 URL は http://localhost:8768/ です。ローカルで変数が未設定の場合、通話以外を試せます。

LiveKit Server を開発モードでローカル起動する場合は livekit-server --dev --bind 127.0.0.1 --node-ip 127.0.0.1 とし、LIVEKIT_URL を ws://127.0.0.1:7880 にして開発用キーを使ってください。開発用設定は外部に公開しないでください。

- npm test は起動中のアプリに対し Edge と仮想マイクで動作確認します。Chrome の場合は BROWSER を chrome にします。
- node voice20.js は Edge の20画面に合成音を入力し、全380方向の受信を約30秒測定します。負荷が大きいため専用の検証環境で実行してください。既定のローカルアプリを使い、結果は livekit-results.json に保存します。クラウド接続時は使用量が発生します。

参考資料 [Render Blueprint](https://render.com/docs/blueprint-spec) / [LiveKit](https://docs.livekit.io/)
