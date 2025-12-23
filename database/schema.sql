-- Money Transfer Application Database Schema
-- Run this in your Supabase SQL Editor

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    balance NUMERIC(10, 2) NOT NULL DEFAULT 500.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs table (immutable, append-only)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL,
    receiver_id UUID NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('SUCCESS', 'FAILED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_sender ON audit_logs(sender_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_receiver ON audit_logs(receiver_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Add comments for documentation
COMMENT ON TABLE users IS 'Stores user information and balances';
COMMENT ON TABLE audit_logs IS 'Immutable audit log of all transfer attempts';
COMMENT ON COLUMN users.balance IS 'Current account balance in dollars';
COMMENT ON COLUMN audit_logs.status IS 'Transfer status: SUCCESS or FAILED';

