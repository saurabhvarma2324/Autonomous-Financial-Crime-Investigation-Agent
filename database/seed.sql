-- Seed file for ArthaDrishti Demo Mode

INSERT INTO accounts (id, account_number, name, type, status, risk_score) VALUES
('ACC-10082', '0092110022', 'Demo Entity A', 'BUSINESS', 'ACTIVE', 91),
('ACC-10211', '0092110023', 'Demo Entity B', 'BUSINESS', 'ACTIVE', 75),
('ACC-10542', '0092110024', 'Demo Entity C', 'BUSINESS', 'ACTIVE', 80),
('ACC-10881', '0092110025', 'Demo Entity D', 'BUSINESS', 'ACTIVE', 85);

INSERT INTO cases (id, primary_account, risk_score, risk_level, status, assigned_investigator) VALUES
('CASE-1042', 'ACC-10082', 91, 'HIGH', 'Under Investigation', 'Demo Investigator');

INSERT INTO transactions (id, sender_account, receiver_account, amount, transaction_type, risk_score) VALUES
('TXN-901', 'ACC-10082', 'ACC-10211', 90000, 'TRANSFER', 80),
('TXN-902', 'ACC-10211', 'ACC-10542', 85000, 'TRANSFER', 85),
('TXN-903', 'ACC-10542', 'ACC-10881', 82000, 'TRANSFER', 90),
('TXN-904', 'ACC-10881', 'ACC-10082', 80000, 'TRANSFER', 95);

INSERT INTO risk_indicators (case_id, type, severity, value, description) VALUES
('CASE-1042', 'Velocity', 'HIGH', '42 txns/hr', 'Transaction frequency is significantly higher than historical baseline.'),
('CASE-1042', 'Network', 'HIGH', '5 nodes', 'Complex transaction paths with newly formed relationships.');
