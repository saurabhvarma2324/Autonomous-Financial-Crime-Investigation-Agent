CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE accounts (
    id VARCHAR(50) PRIMARY KEY,
    account_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255),
    type VARCHAR(50),
    status VARCHAR(50),
    risk_score INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cases (
    id VARCHAR(50) PRIMARY KEY,
    primary_account VARCHAR(50) REFERENCES accounts(id),
    risk_score INTEGER,
    risk_level VARCHAR(20),
    status VARCHAR(50),
    assigned_investigator VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    id VARCHAR(50) PRIMARY KEY,
    sender_account VARCHAR(50) REFERENCES accounts(id),
    receiver_account VARCHAR(50) REFERENCES accounts(id),
    amount DECIMAL(15, 2),
    transaction_type VARCHAR(50),
    location VARCHAR(255),
    device_id VARCHAR(100),
    risk_score INTEGER,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE risk_scores (
    id SERIAL PRIMARY KEY,
    case_id VARCHAR(50) REFERENCES cases(id),
    behaviour_score INTEGER,
    network_score INTEGER,
    amount_anomaly INTEGER,
    velocity_score INTEGER,
    historical_deviation INTEGER,
    total_score INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE risk_indicators (
    id SERIAL PRIMARY KEY,
    case_id VARCHAR(50) REFERENCES cases(id),
    type VARCHAR(100),
    severity VARCHAR(20),
    value VARCHAR(255),
    description TEXT
);

CREATE TABLE investigations (
    id SERIAL PRIMARY KEY,
    case_id VARCHAR(50) REFERENCES cases(id),
    investigator VARCHAR(255),
    status VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alerts (
    id VARCHAR(50) PRIMARY KEY,
    case_id VARCHAR(50) REFERENCES cases(id),
    severity VARCHAR(20),
    account_id VARCHAR(50) REFERENCES accounts(id),
    category VARCHAR(100),
    description TEXT,
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE regulatory_reports (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    report_type VARCHAR(100),
    case_id VARCHAR(50) REFERENCES cases(id),
    account_id VARCHAR(50) REFERENCES accounts(id),
    entity_name VARCHAR(255),
    status VARCHAR(50),
    risk_score INTEGER,
    risk_level VARCHAR(20),
    jurisdiction VARCHAR(100),
    filed_by VARCHAR(255),
    filing_authority VARCHAR(255),
    narrative TEXT,
    estimated_volume VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    action VARCHAR(255),
    case_id VARCHAR(50),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
