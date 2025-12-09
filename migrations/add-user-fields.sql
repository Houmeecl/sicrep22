-- Migration: Add new fields to users table
-- Date: 2025-12-09
-- Description: Adds providerId, requiresPasswordChange, and lastLoginAt fields to users table

-- Add providerId column (references providers table)
ALTER TABLE users
ADD COLUMN IF NOT EXISTS provider_id VARCHAR REFERENCES providers(id);

-- Add requiresPasswordChange column (default false)
ALTER TABLE users
ADD COLUMN IF NOT EXISTS requires_password_change BOOLEAN NOT NULL DEFAULT false;

-- Add lastLoginAt column (nullable timestamp)
ALTER TABLE users
ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;

-- Add comment for documentation
COMMENT ON COLUMN users.provider_id IS 'Link to provider for auto-generated users';
COMMENT ON COLUMN users.requires_password_change IS 'Force password change on first login';
COMMENT ON COLUMN users.last_login_at IS 'Track last login time';
