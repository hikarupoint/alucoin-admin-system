# Alucoin+ 管理者システム

Alucoin+アプリの管理者向けWebシステムです。

## 機能

- 換金申請管理
- 回収申請管理
- 事業者管理
- コイン付与管理
- システム設定

## 技術スタック

- Node.js + Express
- SQLite/PostgreSQL
- HTML/CSS/JavaScript

## ローカル開発

### 前提条件

- Node.js 16以上
- npm

### セットアップ

1. 依存関係をインストール
```bash
npm install
```

2. 開発サーバーを起動
```bash
# SQLite版（ローカル開発用）
npm run dev:sqlite

# PostgreSQL版（本番環境用）
npm run dev
```

3. ブラウザでアクセス
```
http://localhost:3000/admin-system.html
```

## デプロイ

### Railway.app

1. Railway.appにアカウント作成
2. GitHubリポジトリを連携
3. PostgreSQLアドオンを追加
4. 環境変数を設定
5. 自動デプロイ

### 環境変数

```env
# データベース設定
DB_HOST=your_db_host
DB_PORT=5432
DB_NAME=your_db_name
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# サーバー設定
PORT=3000
NODE_ENV=production

# JWT設定
JWT_SECRET=your_jwt_secret_key
```

## API エンドポイント

- `GET /api/users` - ユーザー一覧
- `GET /api/exchange-applications` - 換金申請一覧
- `GET /api/collection-applications` - 回収申請一覧
- `GET /api/businesses` - 事業者一覧
- `GET /api/coin-history` - コイン履歴
- `GET /api/dashboard` - ダッシュボードデータ
- `GET /api/settings` - システム設定

## ライセンス

MIT License