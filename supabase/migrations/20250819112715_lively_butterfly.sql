/*
  # Configure Professional User Roles

  1. User Configuration
    - Configure admin user: support@poojabharat.com
    - Configure coach users: poojaset@gmail.com, bharat.consultant@gmail.com
    - Set appropriate tiers and permissions

  2. Security
    - Ensure proper role assignments
    - Set professional tier limits
    - Configure access permissions
*/

-- Configure Admin User (support@poojabharat.com)
INSERT INTO user_profiles (
  id,
  email,
  role,
  first_name,
  last_name,
  company_name,
  tier,
  tier_limits,
  settings
) VALUES (
  '05ae8528-5f6c-4208-96fc-fc7b3528c90b',
  'support@poojabharat.com',
  'admin',
  'Support',
  'Team',
  'HeartConnect Therapy Services',
  'professional',
  '{
    "ai_tools": true,
    "campaigns": true,
    "max_webinars": 100,
    "max_customers": 10000
  }'::jsonb,
  '{
    "notifications": true,
    "email_updates": true,
    "admin_access": true
  }'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  role = EXCLUDED.role,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  company_name = EXCLUDED.company_name,
  tier = EXCLUDED.tier,
  tier_limits = EXCLUDED.tier_limits,
  settings = EXCLUDED.settings,
  updated_at = now();

-- Configure Coach User - Pooja (poojaset@gmail.com)
INSERT INTO user_profiles (
  id,
  email,
  role,
  first_name,
  last_name,
  company_name,
  tier,
  tier_limits,
  settings
) VALUES (
  '3e92c207-9675-4541-9c9b-e88a76408090',
  'poojaset@gmail.com',
  'coach',
  'Pooja',
  'Sethi',
  'HeartConnect Therapy Services',
  'professional',
  '{
    "ai_tools": true,
    "campaigns": true,
    "max_webinars": 50,
    "max_customers": 1000
  }'::jsonb,
  '{
    "notifications": true,
    "email_updates": true,
    "coach_access": true
  }'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  role = EXCLUDED.role,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  company_name = EXCLUDED.company_name,
  tier = EXCLUDED.tier,
  tier_limits = EXCLUDED.tier_limits,
  settings = EXCLUDED.settings,
  updated_at = now();

-- Configure Coach User - Bharat (bharat.consultant@gmail.com)
INSERT INTO user_profiles (
  id,
  email,
  role,
  first_name,
  last_name,
  company_name,
  tier,
  tier_limits,
  settings
) VALUES (
  '46fa273c-545b-4010-b708-5a02b53de121',
  'bharat.consultant@gmail.com',
  'coach',
  'Bharat',
  'Consultant',
  'HeartConnect Therapy Services',
  'professional',
  '{
    "ai_tools": true,
    "campaigns": true,
    "max_webinars": 50,
    "max_customers": 1000
  }'::jsonb,
  '{
    "notifications": true,
    "email_updates": true,
    "coach_access": true
  }'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  role = EXCLUDED.role,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  company_name = EXCLUDED.company_name,
  tier = EXCLUDED.tier,
  tier_limits = EXCLUDED.tier_limits,
  settings = EXCLUDED.settings,
  updated_at = now();

-- Configure App Users for Therapy Portal

-- Admin App User
INSERT INTO app_users (
  user_id,
  full_name,
  role
) VALUES (
  '05ae8528-5f6c-4208-96fc-fc7b3528c90b',
  'Support Team',
  'admin'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  updated_at = now();

-- Coach App User - Pooja
INSERT INTO app_users (
  user_id,
  full_name,
  role
) VALUES (
  '3e92c207-9675-4541-9c9b-e88a76408090',
  'Pooja Sethi',
  'coach'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  updated_at = now();

-- Coach App User - Bharat
INSERT INTO app_users (
  user_id,
  full_name,
  role
) VALUES (
  '46fa273c-545b-4010-b708-5a02b53de121',
  'Bharat Consultant',
  'coach'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  updated_at = now();