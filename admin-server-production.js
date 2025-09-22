const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const { query, transaction } = require('./database/connection');

const app = express();
const PORT = process.env.PORT || 3000;

// セキュリティミドルウェア
app.use(helmet());

// レート制限
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分
  max: 100, // リクエスト制限
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS設定
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com', 'https://admin.yourdomain.com'] 
    : true,
  credentials: true
};
app.use(cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// ヘルスチェック
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ユーザー関連API
app.get('/api/users', async (req, res) => {
  try {
    const result = await query('SELECT * FROM users WHERE is_active = true ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('ユーザー取得エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { point_id, name, phone, email, password_hash, postal_code, address, area, area_code } = req.body;
    
    const result = await query(
      `INSERT INTO users (point_id, name, phone, email, password_hash, postal_code, address, area, area_code) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [point_id, name, phone, email, password_hash, postal_code, address, area, area_code]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('ユーザー作成エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 交換申請API
app.get('/api/exchange-applications', async (req, res) => {
  try {
    const result = await query(`
      SELECT ea.*, u.name as customer_name, u.address, u.phone 
      FROM exchange_applications ea
      JOIN users u ON ea.user_id = u.id
      ORDER BY ea.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('交換申請取得エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/exchange-applications', async (req, res) => {
  try {
    const { customerId, name, address, phone, alucoinAmount, alucoinPlusAmount, status } = req.body;
    
    // ユーザーIDを取得
    const userResult = await query('SELECT id FROM users WHERE point_id = $1', [customerId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userId = userResult.rows[0].id;
    const totalAmount = (alucoinAmount || 0) * 50 + (alucoinPlusAmount || 0) * 50;
    
    const result = await query(
      `INSERT INTO exchange_applications 
       (user_id, point_id, customer_name, address, phone_number, alucoin_amount, alucoin_plus_amount, payment_method, total_amount, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [userId, customerId, name, address, phone, alucoinAmount || 0, alucoinPlusAmount || 0, 'cash', totalAmount, status || 'new_application']
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('交換申請作成エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 回収申請API
app.get('/api/collection-applications', async (req, res) => {
  try {
    const result = await query(`
      SELECT ca.*, u.name as customer_name, u.address, u.phone 
      FROM collection_applications ca
      JOIN users u ON ca.user_id = u.id
      ORDER BY ca.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('回収申請取得エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/collection-applications', async (req, res) => {
  try {
    const { pointId, name, address, phone, aluminumWeight, electronicsWeight, status } = req.body;
    
    // ユーザーIDを取得
    const userResult = await query('SELECT id FROM users WHERE point_id = $1', [pointId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userId = userResult.rows[0].id;
    
    const result = await query(
      `INSERT INTO collection_applications 
       (user_id, point_id, name, address, phone, aluminum_weight, electronics_weight, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [userId, pointId, name, address, phone, aluminumWeight, electronicsWeight, status || 'new_application']
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('回収申請作成エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 事業者API
app.get('/api/businesses', async (req, res) => {
  try {
    const result = await query('SELECT * FROM businesses WHERE is_active = true ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('事業者取得エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/businesses', async (req, res) => {
  try {
    const { name, address, phone, lineId, contactPerson, licenseNumber } = req.body;
    
    // 事業者コード生成
    const businessCode = `SGOT${String(Date.now()).slice(-4)}`;
    
    const result = await query(
      `INSERT INTO businesses (business_code, name, address, city_code, phone, line_id, contact_person, license_number) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [businessCode, name, address, '25201', phone, lineId, contactPerson, licenseNumber]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('事業者作成エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// コイン履歴API
app.get('/api/coin-history', async (req, res) => {
  try {
    const result = await query('SELECT * FROM coin_history WHERE processed = false ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('コイン履歴取得エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/coin-history', async (req, res) => {
  try {
    const { userId, pointId, type, alucoinAmount, alucoinPlusAmount, description } = req.body;
    
    const result = await query(
      `INSERT INTO coin_history (user_id, point_id, type, alucoin_amount, alucoin_plus_amount, description) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [userId, pointId, type, alucoinAmount || 0, alucoinPlusAmount || 0, description]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('コイン履歴作成エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/update-coin-history', async (req, res) => {
  try {
    const histories = req.body;
    
    await transaction(async (client) => {
      for (const history of histories) {
        await client.query(
          'UPDATE coin_history SET processed = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
          [history.id]
        );
      }
    });
    
    res.json({ message: 'Coin history updated successfully' });
  } catch (error) {
    console.error('コイン履歴更新エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// システム設定API
app.get('/api/settings', async (req, res) => {
  try {
    const result = await query('SELECT * FROM system_settings ORDER BY setting_key');
    const settings = {};
    result.rows.forEach(row => {
      settings[row.setting_key] = row.setting_value;
    });
    res.json(settings);
  } catch (error) {
    console.error('設定取得エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const settings = req.body;
    
    await transaction(async (client) => {
      for (const [key, value] of Object.entries(settings)) {
        await client.query(
          'UPDATE system_settings SET setting_value = $1, updated_at = CURRENT_TIMESTAMP WHERE setting_key = $2',
          [value, key]
        );
      }
    });
    
    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    console.error('設定更新エラー:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 管理画面
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-system.html'));
});

// エラーハンドリング
app.use((err, req, res, next) => {
  console.error('サーバーエラー:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`🚀 管理者システムサーバーが起動しました: http://localhost:${PORT}`);
  console.log(`📊 管理画面: http://localhost:${PORT}/admin-system.html`);
  console.log(`🔗 API エンドポイント: http://localhost:${PORT}/api/*`);
  console.log(`🌍 環境: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
