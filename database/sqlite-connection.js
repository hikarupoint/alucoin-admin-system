const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// SQLiteデータベースファイルのパス
const dbPath = path.join(__dirname, 'alucoin.db');

// データベース接続
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('SQLite接続エラー:', err.message);
  } else {
    console.log('SQLiteデータベースに接続しました:', dbPath);
  }
});

// データベースクエリ実行関数（Promise版）
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      db.all(sql, params, (err, rows) => {
        if (err) {
          console.error('クエリエラー:', err);
          reject(err);
        } else {
          const duration = Date.now() - start;
          console.log('クエリ実行時間:', duration, 'ms');
          resolve({ rows });
        }
      });
    } else {
      db.run(sql, params, function(err) {
        if (err) {
          console.error('クエリエラー:', err);
          reject(err);
        } else {
          const duration = Date.now() - start;
          console.log('クエリ実行時間:', duration, 'ms');
          resolve({ 
            rows: [{ id: this.lastID, changes: this.changes }] 
          });
        }
      });
    }
  });
};

// トランザクション実行関数
const transaction = async (callback) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      
      const client = {
        query: (sql, params = []) => {
          return new Promise((resolve, reject) => {
            if (sql.trim().toUpperCase().startsWith('SELECT')) {
              db.all(sql, params, (err, rows) => {
                if (err) reject(err);
                else resolve({ rows });
              });
            } else {
              db.run(sql, params, function(err) {
                if (err) reject(err);
                else resolve({ 
                  rows: [{ id: this.lastID, changes: this.changes }] 
                });
              });
            }
          });
        }
      };

      callback(client)
        .then(result => {
          db.run('COMMIT', (err) => {
            if (err) reject(err);
            else resolve(result);
          });
        })
        .catch(error => {
          db.run('ROLLBACK', (err) => {
            if (err) console.error('ロールバックエラー:', err);
            reject(error);
          });
        });
    });
  });
};

// データベース初期化
const initializeDatabase = async () => {
  try {
    const fs = require('fs');
    const schemaPath = path.join(__dirname, 'sqlite-schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('SQLiteデータベースを初期化中...');
    
    // スキーマを実行
    const statements = schemaSQL.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await query(statement);
      }
    }
    
    console.log('✅ SQLiteデータベースの初期化が完了しました！');
    
    // 初期データの確認
    const userCount = await query('SELECT COUNT(*) as count FROM users');
    const businessCount = await query('SELECT COUNT(*) as count FROM businesses');
    
    console.log(`ユーザー数: ${userCount.rows[0].count}`);
    console.log(`事業者数: ${businessCount.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ データベース初期化エラー:', error);
    throw error;
  }
};

// データベース接続を閉じる
const closeDatabase = () => {
  return new Promise((resolve) => {
    db.close((err) => {
      if (err) {
        console.error('データベースクローズエラー:', err);
      } else {
        console.log('データベース接続を閉じました');
      }
      resolve();
    });
  });
};

module.exports = {
  db,
  query,
  transaction,
  initializeDatabase,
  closeDatabase
};
