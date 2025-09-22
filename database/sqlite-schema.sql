-- Alucoin+ システム SQLite版データベーススキーマ
-- ローカル開発用

-- ユーザーテーブル
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    point_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    address TEXT NOT NULL,
    area TEXT NOT NULL,
    area_code TEXT NOT NULL,
    alucoin INTEGER DEFAULT 100,
    alucoin_plus INTEGER DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    member_rank TEXT DEFAULT 'ブロンズ会員',
    rank_expiry_date TEXT,
    registration_date TEXT DEFAULT CURRENT_TIMESTAMP,
    last_login TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 事業者テーブル
CREATE TABLE IF NOT EXISTS businesses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    city_code TEXT NOT NULL,
    phone TEXT NOT NULL,
    line_id TEXT,
    contact_person TEXT,
    license_number TEXT,
    photo_url TEXT,
    registration_date TEXT DEFAULT CURRENT_TIMESTAMP,
    is_approved BOOLEAN DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 交換申請テーブル
CREATE TABLE IF NOT EXISTS exchange_applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    point_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    alucoin_amount INTEGER DEFAULT 0,
    alucoin_plus_amount INTEGER DEFAULT 0,
    payment_method TEXT NOT NULL,
    total_amount INTEGER NOT NULL,
    status TEXT DEFAULT '新規申請',
    application_date TEXT DEFAULT CURRENT_TIMESTAMP,
    processed BOOLEAN DEFAULT 0,
    business_number TEXT,
    business_name TEXT,
    business_line_id TEXT,
    business_phone TEXT,
    sent_method TEXT,
    sent_date TEXT,
    completed_date TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
);

-- 回収申請テーブル
CREATE TABLE IF NOT EXISTS collection_applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    point_id TEXT NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    aluminum_weight REAL,
    electronics_weight REAL,
    photos TEXT, -- JSON文字列として保存
    status TEXT DEFAULT 'new_application',
    application_date TEXT DEFAULT CURRENT_TIMESTAMP,
    business_code TEXT,
    business_number TEXT,
    completed_date TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
);

-- コイン履歴テーブル
CREATE TABLE IF NOT EXISTS coin_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    point_id TEXT NOT NULL,
    type TEXT NOT NULL,
    alucoin_amount INTEGER DEFAULT 0,
    alucoin_plus_amount INTEGER DEFAULT 0,
    description TEXT,
    processed BOOLEAN DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
);

-- ガチャアイテムテーブル
CREATE TABLE IF NOT EXISTS gacha_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    point_id TEXT NOT NULL,
    item_id TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    value INTEGER,
    obtained_date TEXT DEFAULT CURRENT_TIMESTAMP,
    expiry_date TEXT,
    synthesized BOOLEAN DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
);

-- システム設定テーブル
CREATE TABLE IF NOT EXISTS system_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    setting_key TEXT UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_users_point_id ON users(point_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_businesses_code ON businesses(business_code);
CREATE INDEX IF NOT EXISTS idx_exchange_applications_point_id ON exchange_applications(point_id);
CREATE INDEX IF NOT EXISTS idx_exchange_applications_status ON exchange_applications(status);
CREATE INDEX IF NOT EXISTS idx_collection_applications_point_id ON collection_applications(point_id);
CREATE INDEX IF NOT EXISTS idx_collection_applications_status ON collection_applications(status);
CREATE INDEX IF NOT EXISTS idx_coin_history_point_id ON coin_history(point_id);
CREATE INDEX IF NOT EXISTS idx_coin_history_processed ON coin_history(processed);
CREATE INDEX IF NOT EXISTS idx_gacha_items_point_id ON gacha_items(point_id);

-- 初期設定データの挿入
INSERT OR IGNORE INTO system_settings (setting_key, setting_value, description) VALUES
('line_api_key', '', 'LINE API キー'),
('exchange_rate_alucoin', '50', 'alucoin換金レート（円/枚）'),
('exchange_rate_alucoin_plus', '50', 'alucoin+換金レート（円/枚）'),
('coin_rate_aluminum', '10', 'アルミニウム回収レート（円/kg）'),
('coin_rate_electronics', '10', '電子機器回収レート（円/kg）'),
('min_exchange_amount', '300', '最小換金枚数'),
('gacha_cost_single', '30', '単発ガチャコスト'),
('gacha_cost_10x', '300', '10連ガチャコスト');

-- サンプルユーザーデータ（テスト用）
INSERT OR IGNORE INTO users (point_id, name, phone, email, password_hash, postal_code, address, area, area_code, alucoin, alucoin_plus, total_points, member_rank) VALUES
('OT0000001', 'テストユーザー', '09012345678', 'test@example.com', '$2a$10$example_hash', '520-0001', '滋賀県大津市テスト町1-1-1', '大津市', 'OT', 500, 500, 1000, 'シルバー会員');

-- サンプル事業者データ（テスト用）
INSERT OR IGNORE INTO businesses (business_code, name, address, city_code, phone, line_id, contact_person, license_number, is_approved) VALUES
('SGOT01', 'テスト回収業者', '滋賀県大津市事業者町1-1-1', '25201', '077-123-4567', '@test-business', '田中太郎', '滋賀県公安委員会許可 第12345678901号', 1);
