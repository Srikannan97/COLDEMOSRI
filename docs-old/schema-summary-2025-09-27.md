# HeartConnect Database Schema Summary

**Generated:** 2025-09-27T13:38:08.827Z
**Tool:** HeartConnect Schema Dump v1.0

## 📊 Overview

- **Total Tables:** 112
- **Total Views:** 0
- **Accessible Tables:** 10
- **Code-Referenced Tables:** 102

## 📋 All Tables

- `user_profiles` (BASE TABLE) - accessible
- `individual_user_profiles` (BASE TABLE) - accessible
- `couples` (BASE TABLE) - accessible
- `assessments` (BASE TABLE) - accessible
- `spiritual_data_submissions` (BASE TABLE) - accessible
- `personal_predictions` (BASE TABLE) - accessible
- `messages` (BASE TABLE) - accessible
- `coach_assignments` (BASE TABLE) - accessible
- `support_tickets` (BASE TABLE) - accessible
- `community_members` (BASE TABLE) - accessible
- `auth.users` (BASE TABLE) - referenced_in_code
- `user_spiritual_profiles` (BASE TABLE) - referenced_in_code
- `consents` (BASE TABLE) - referenced_in_code
- `user_privacy_settings` (BASE TABLE) - referenced_in_code
- `individual_privacy_settings` (BASE TABLE) - referenced_in_code
- `user_key_pairs` (BASE TABLE) - referenced_in_code
- `active_individual_profiles` (BASE TABLE) - referenced_in_code
- `anonymous_identities` (BASE TABLE) - referenced_in_code
- `anonymous_profile_roles` (BASE TABLE) - referenced_in_code
- `ai_analysis_status` (BASE TABLE) - referenced_in_code
- `analysis_workflow_status` (BASE TABLE) - referenced_in_code
- `agentic_processing_queue` (BASE TABLE) - referenced_in_code
- `astrology_birthdata` (BASE TABLE) - referenced_in_code
- `astro_analysis` (BASE TABLE) - referenced_in_code
- `palmistry_submissions` (BASE TABLE) - referenced_in_code
- `palmistry_analysis` (BASE TABLE) - referenced_in_code
- `palmistry` (BASE TABLE) - referenced_in_code
- `numerology_profiles` (BASE TABLE) - referenced_in_code
- `voice_analysis_results` (BASE TABLE) - referenced_in_code
- `voice-recordings` (BASE TABLE) - referenced_in_code
- `individual_spiritual_insights` (BASE TABLE) - referenced_in_code
- `individual_spiritual_summaries` (BASE TABLE) - referenced_in_code
- `individual_spiritual_summary` (BASE TABLE) - referenced_in_code
- `spiritual_predictions` (BASE TABLE) - referenced_in_code
- `spiritual_cycle_tracking` (BASE TABLE) - referenced_in_code
- `partner_compatibility_matches` (BASE TABLE) - referenced_in_code
- `relationship_predictions` (BASE TABLE) - referenced_in_code
- `churn_predictions` (BASE TABLE) - referenced_in_code
- `prediction_models` (BASE TABLE) - referenced_in_code
- `prediction_accuracy_metrics` (BASE TABLE) - referenced_in_code
- `prediction_bias_monitoring` (BASE TABLE) - referenced_in_code
- `prediction_interactions` (BASE TABLE) - referenced_in_code
- `prediction_privacy_settings` (BASE TABLE) - referenced_in_code
- `prediction_ab_tests` (BASE TABLE) - referenced_in_code
- `ml_model_outputs` (BASE TABLE) - referenced_in_code
- `success_predictions` (BASE TABLE) - referenced_in_code
- `active_predictions_summary` (BASE TABLE) - referenced_in_code
- `assessment_submissions` (BASE TABLE) - referenced_in_code
- `assessment_question_bank` (BASE TABLE) - referenced_in_code
- `responses` (BASE TABLE) - referenced_in_code
- `assessment_responses` (BASE TABLE) - referenced_in_code
- `personality_assessments` (BASE TABLE) - referenced_in_code
- `personality_compatibility` (BASE TABLE) - referenced_in_code
- `comprehensive_personality_profiles` (BASE TABLE) - referenced_in_code
- `questions` (BASE TABLE) - referenced_in_code
- `submissions` (BASE TABLE) - referenced_in_code
- `quality_assessments` (BASE TABLE) - referenced_in_code
- `quality_metrics` (BASE TABLE) - referenced_in_code
- `individual_matchmaking_preferences` (BASE TABLE) - referenced_in_code
- `user_matchmaking_preferences` (BASE TABLE) - referenced_in_code
- `active_matchmaking_users` (BASE TABLE) - referenced_in_code
- `compatibility_analyses` (BASE TABLE) - referenced_in_code
- `compatibility_analysis` (BASE TABLE) - referenced_in_code
- `compatibility_results` (BASE TABLE) - referenced_in_code
- `compatibility_accuracy_analysis` (BASE TABLE) - referenced_in_code
- `matchmaking_audit_log` (BASE TABLE) - referenced_in_code
- `matchmaking_feedback` (BASE TABLE) - referenced_in_code
- `matchmaking_relationship_insights` (BASE TABLE) - referenced_in_code
- `match_outcome_tracking` (BASE TABLE) - referenced_in_code
- `anonymous_compatibility_results` (BASE TABLE) - referenced_in_code
- `v_matchmaking_system_health` (BASE TABLE) - referenced_in_code
- `couple_members` (BASE TABLE) - referenced_in_code
- `enhanced_pair_codes` (BASE TABLE) - referenced_in_code
- `couple_compatibility_analysis` (BASE TABLE) - referenced_in_code
- `relationship_analysis` (BASE TABLE) - referenced_in_code
- `relationship_health_scores` (BASE TABLE) - referenced_in_code
- `relationship_metrics` (BASE TABLE) - referenced_in_code
- `relationship_goals` (BASE TABLE) - referenced_in_code
- `relationship_milestones` (BASE TABLE) - referenced_in_code
- `relationship_milestone_tracking` (BASE TABLE) - referenced_in_code
- `relationship_progression_tracking` (BASE TABLE) - referenced_in_code
- `relationship_risk_monitoring` (BASE TABLE) - referenced_in_code
- `relationship_benchmarking` (BASE TABLE) - referenced_in_code
- `v_couple_domain_gaps` (BASE TABLE) - referenced_in_code
- `v_couple_risk_index` (BASE TABLE) - referenced_in_code
- `v_partner_domain_scores` (BASE TABLE) - referenced_in_code
- `available_coaches_for_assignment` (BASE TABLE) - referenced_in_code
- `coaching_plans` (BASE TABLE) - referenced_in_code
- `coaching_tasks` (BASE TABLE) - referenced_in_code
- `ai_coaching_sessions` (BASE TABLE) - referenced_in_code
- `therapy_sessions` (BASE TABLE) - referenced_in_code
- `coach_availability` (BASE TABLE) - referenced_in_code
- `coach_alerts` (BASE TABLE) - referenced_in_code
- `coach_alert_settings` (BASE TABLE) - referenced_in_code
- `coaching_relationship_patterns` (BASE TABLE) - referenced_in_code
- `secure_messages` (BASE TABLE) - referenced_in_code
- `partner_messages` (BASE TABLE) - referenced_in_code
- `couple_messages` (BASE TABLE) - referenced_in_code
- `group_messages` (BASE TABLE) - referenced_in_code
- `chat_messages` (BASE TABLE) - referenced_in_code
- `chat_rooms` (BASE TABLE) - referenced_in_code
- `chat_room_users` (BASE TABLE) - referenced_in_code
- `conversations` (BASE TABLE) - referenced_in_code
- `conversation_participants` (BASE TABLE) - referenced_in_code
- `message_attachments` (BASE TABLE) - referenced_in_code
- `message-attachments` (BASE TABLE) - referenced_in_code
- `message_reactions` (BASE TABLE) - referenced_in_code
- `message_flags` (BASE TABLE) - referenced_in_code
- `typing_indicators` (BASE TABLE) - referenced_in_code
- `user_active_conversations` (BASE TABLE) - referenced_in_code
- `anonymous_messages` (BASE TABLE) - referenced_in_code
- `anonymous_conversations` (BASE TABLE) - referenced_in_code

## 👁️ Views



## 🏷️ Table Categories

### User Management & Authentication
- `auth.users`, `user_profiles`, `individual_user_profiles`
- `user_spiritual_profiles`, `consents`, `user_privacy_settings`

### Spiritual Analysis & Vedic Systems
- `spiritual_data_submissions`, `ai_analysis_status`, `analysis_workflow_status`
- `astrology_birthdata`, `palmistry_submissions`, `numerology_profiles`

### Psychology & Assessment
- `assessments`, `assessment_submissions`, `responses`
- `personality_assessments`, `comprehensive_personality_profiles`

### AI/ML Predictions & Intelligence
- `personal_predictions`, `relationship_predictions`, `prediction_models`
- `ml_model_outputs`, `prediction_accuracy_metrics`

### Matchmaking & Compatibility
- `partner_compatibility_matches`, `compatibility_analyses`
- `matchmaking_audit_log`, `individual_matchmaking_preferences`

### Couples & Relationship Management
- `couples`, `couple_members`, `enhanced_pair_codes`
- `relationship_analysis`, `relationship_health_scores`

### Professional Services & Coaching
- `coach_assignments`, `coaching_plans`, `therapy_sessions`
- `ai_coaching_sessions`, `coaching_relationship_patterns`

### Communication & Messaging
- `messages`, `secure_messages`, `conversations`
- `chat_rooms`, `message_attachments`

### Community & Social Features
- `community_members`, `forum_posts`, `peer_support_groups`
- `community_activity`, `community_leaderboard`

### Analytics & Engagement
- `usage_analytics`, `user_engagement`, `performance_metrics`
- `engagement_score_tracking`, `user_behavior_actions`

---

*This summary provides an overview of the HeartConnect database schema for development and maintenance purposes.*
