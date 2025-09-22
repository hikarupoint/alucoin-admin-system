-- Alucoin+ システム データベーススキーマ
-- PostgreSQL用

-- ユーザーテーブル
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    point_id VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    address TEXT NOT NULL,
    area VARCHAR(50) NOT NULL,
    area_code VARCHAR(10) NOT NULL,
    alucoin INTEGER DEFAULT 100,
    alucoin_plus INTEGER DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    member_rank VARCHAR(50) DEFAULT 'ブロンズ会員',
    rank_expiry_date TIMESTAMP,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 事業者テーブル
CREATE TABLE businesses (
    id SERIAL PRIMARY KEY,
    business_code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    city_code VARCHAR(10) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    line_id VARCHAR(100),
    contact_person VARCHAR(100),
    license_number VARCHAR(200),
    photo_url TEXT,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_approved BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 交換申請テーブル
CREATE TABLE exchange_applications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    point_id VARCHAR(20) NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    alucoin_amount INTEGER DEFAULT 0,
    alucoin_plus_amount INTEGER DEFAULT 0,
    payment_method VARCHAR(20) NOT NULL,
    total_amount INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT '新規申請',
    application_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed BOOLEAN DEFAULT false,
    business_number VARCHAR(20),
    business_name VARCHAR(200),
    business_line_id VARCHAR(100),
    business_phone VARCHAR(20),
    sent_method VARCHAR(20),
    sent_date TIMESTAMP,
    completed_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 回収申請テーブル
CREATE TABLE collection_applications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    point_id VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    aluminum_weight DECIMAL(10,2),
    electronics_weight DECIMAL(10,2),
    photos JSONB,
    status VARCHAR(50) DEFAULT 'new_application',
    application_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    business_code VARCHAR(20),
    business_number VARCHAR(20),
    completed_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- コイン履歴テーブル
CREATE TABLE coin_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    point_id VARCHAR(20) NOT NULL,
    type VARCHAR(50) NOT NULL,
    alucoin_amount INTEGER DEFAULT 0,
    alucoin_plus_amount INTEGER DEFAULT 0,
    description TEXT,
    processed BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ガチャアイテムテーブル
CREATE TABLE gacha_items (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    point_id VARCHAR(20) NOT NULL,
    item_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    value INTEGER,
    obtained_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiry_date TIMESTAMP,
    synthesized BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- システム設定テーブル
CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- インデックス作成
CREATE INDEX idx_users_point_id ON users(point_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_businesses_code ON businesses(business_code);
CREATE INDEX idx_exchange_applications_point_id ON exchange_applications(point_id);
CREATE INDEX idx_exchange_applications_status ON exchange_applications(status);
CREATE INDEX idx_collection_applications_point_id ON collection_applications(point_id);
CREATE INDEX idx_collection_applications_status ON collection_applications(status);
CREATE INDEX idx_coin_history_point_id ON coin_history(point_id);
CREATE INDEX idx_coin_history_processed ON coin_history(processed);
CREATE INDEX idx_gacha_items_point_id ON gacha_items(point_id);

-- 初期設定データの挿入
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('line_api_key', '', 'LINE API キー'),
('exchange_rate_alucoin', '50', 'alucoin換金レート（円/枚）'),
('exchange_rate_alucoin_plus', '50', 'alucoin+換金レート（円/枚）'),
('coin_rate_aluminum', '10', 'アルミニウム回収レート（円/kg）'),
('coin_rate_electronics', '10', '電子機器回収レート（円/kg）'),
('min_exchange_amount', '300', '最小換金枚数'),
('gacha_cost_single', '30', '単発ガチャコスト'),
('gacha_cost_10x', '300', '10連ガチャコスト');

-- サンプルユーザーデータ（テスト用）
INSERT INTO users (point_id, name, phone, email, password_hash, postal_code, address, area, area_code, alucoin, alucoin_plus, total_points, member_rank) VALUES
('OT0000001', 'テストユーザー', '09012345678', 'test@example.com', '$2a$10$example_hash', '520-0001', '滋賀県大津市テスト町1-1-1', '大津市', 'OT', 500, 500, 1000, 'シルバー会員');

-- サンプル事業者データ（テスト用）
INSERT INTO businesses (business_code, name, address, city_code, phone, line_id, contact_person, license_number, is_approved) VALUES
('SGOT01', 'テスト回収業者', '滋賀県大津市事業者町1-1-1', '25201', '077-123-4567', '@test-business', '田中太郎', '滋賀県公安委員会許可 第12345678901号', true);
