const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

// データベース接続設定
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function setupDatabase() {
  try {
    console.log('データベースセットアップを開始します...');

    // 1. データベースが存在しない場合は作成
    const dbName = process.env.DB_NAME || 'alucoin_db';
    const dbUser = process.env.DB_USER || 'alucoin_user';
    const dbPassword = process.env.DB_PASSWORD || 'alucoin_password';

    // postgresデータベースに接続してデータベースを作成
    const adminPool = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      port: process.env.DB_PORT || 5432,
    });

    // データベースの存在確認と作成
    const dbCheck = await adminPool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName]
    );

    if (dbCheck.rows.length === 0) {
      console.log(`データベース ${dbName} を作成中...`);
      await adminPool.query(`CREATE DATABASE "${dbName}"`);
      console.log(`データベース ${dbName} を作成しました`);
    } else {
      console.log(`データベース ${dbName} は既に存在します`);
    }

    // ユーザーの存在確認と作成
    const userCheck = await adminPool.query(
      "SELECT 1 FROM pg_user WHERE usename = $1",
      [dbUser]
    );

    if (userCheck.rows.length === 0) {
      console.log(`ユーザー ${dbUser} を作成中...`);
      await adminPool.query(`CREATE USER "${dbUser}" WITH PASSWORD '${dbPassword}'`);
      await adminPool.query(`GRANT ALL PRIVILEGES ON DATABASE "${dbName}" TO "${dbUser}"`);
      console.log(`ユーザー ${dbUser} を作成しました`);
    } else {
      console.log(`ユーザー ${dbUser} は既に存在します`);
    }

    await adminPool.end();

    // 2. 作成したデータベースに接続
    const appPool = new Pool({
      user: dbUser,
      host: process.env.DB_HOST || 'localhost',
      database: dbName,
      password: dbPassword,
      port: process.env.DB_PORT || 5432,
    });

    // 3. スキーマファイルを読み込んで実行
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    console.log('テーブルとインデックスを作成中...');
    await appPool.query(schemaSQL);
    console.log('テーブルとインデックスの作成が完了しました');

    // 4. 初期データの確認
    const userCount = await appPool.query('SELECT COUNT(*) FROM users');
    const businessCount = await appPool.query('SELECT COUNT(*) FROM businesses');
    
    console.log(`ユーザー数: ${userCount.rows[0].count}`);
    console.log(`事業者数: ${businessCount.rows[0].count}`);

    await appPool.end();

    console.log('✅ データベースセットアップが完了しました！');
    console.log('');
    console.log('次のステップ:');
    console.log('1. 環境変数を設定してください (.env ファイル)');
    console.log('2. npm install で依存関係をインストール');
    console.log('3. npm run dev でサーバーを起動');

  } catch (error) {
    console.error('❌ データベースセットアップエラー:', error);
    process.exit(1);
  }
}

// スクリプトが直接実行された場合のみ実行
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };
