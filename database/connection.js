const { Pool } = require('pg');

// データベース接続設定
const pool = new Pool({
  user: process.env.DB_USER || 'alucoin_user',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'alucoin_db',
  password: process.env.DB_PASSWORD || 'alucoin_password',
  port: process.env.DB_PORT || 5432,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// 接続テスト
pool.on('connect', () => {
  console.log('データベースに接続しました');
});

pool.on('error', (err) => {
  console.error('データベース接続エラー:', err);
});

// データベースクエリ実行関数
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('クエリ実行時間:', duration, 'ms');
    return res;
  } catch (error) {
    console.error('クエリエラー:', error);
    throw error;
  }
};

// トランザクション実行関数
const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  query,
  transaction
};
