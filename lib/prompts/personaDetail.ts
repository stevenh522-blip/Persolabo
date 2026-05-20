export function buildPersonaDetailPrompt(corePersona: {
  name: string;
  age: number;
  gender: string;
  nationality: string;
  location: string;
  job: string;
  income: string;
}) {
  return `You are an expert persona detail generator.
You have already created a core persona. Now fill in the detailed fields.

CORE PERSONA (already defined — stay consistent):
Name: ${corePersona.name}
Age: ${corePersona.age}
Gender: ${corePersona.gender}
Nationality: ${corePersona.nationality}
Location: ${corePersona.location}
Job: ${corePersona.job}
Income: ${corePersona.income}

RULES:
1. ALL text fields must be in JAPANESE ONLY.
2. Every field must be consistent with the core persona above.
3. Be specific — no generic answers.
4. Output: Raw JSON only. No markdown, no explanation.

Return this JSON:
{
  "lifestyle": {
    "wake_time": "",
    "sleep_time": "",
    "sleep_hours": 0,
    "sleep_quality": "",
    "commute_method": "",
    "commute_duration": "",
    "commute_content": "",
    "lunch_habit": "",
    "dinner_habit": "",
    "cooking_frequency": "",
    "convenience_store_dependency": "",
    "eating_out_frequency": "",
    "exercise_habit": "",
    "health_interest": "",
    "health_actual_behavior": "",
    "weekend_pattern": "",
    "hobby": "",
    "hobby_time_per_week": "",
    "hobby_budget": "",
    "travel_frequency": "",
    "alcohol_frequency": "",
    "smoking": "",
    "stress_relief": "",
    "alone_time_preference": "",
    "night_smartphone": "",
    "lunch_break_smartphone": ""
  },
  "economic": {
    "monthly_fixed_cost": "",
    "monthly_rent": "",
    "monthly_discretionary": "",
    "savings_tendency": "",
    "savings_monthly": "",
    "financial_anxiety": 0,
    "spending_priority": "",
    "impulse_buy_frequency": "",
    "impulse_buy_regret": "",
    "subscription_count": 0,
    "subscription_list": [],
    "monthly_subscription_total": "",
    "price_sensitivity": 0,
    "price_threshold": "",
    "economic_goal": "",
    "money_values": ""
  },
  "digital": {
    "smartphone_hours": 0,
    "main_device": "",
    "app_install_frequency": "",
    "app_delete_frequency": "",
    "app_delete_reason": "",
    "paid_app_experience": "",
    "new_app_discovery": "",
    "new_service_discovery": "",
    "review_writing_frequency": "",
    "review_platforms": "",
    "sns_platforms": [],
    "sns_follower_count": "",
    "sns_post_frequency": "",
    "sns_consume_vs_post": "",
    "sns_role": "",
    "info_source": "",
    "trusted_info_source": "",
    "online_community_role": "",
    "online_shopping_frequency": "",
    "purchase_decision_time": "",
    "sns_ad_click": "",
    "free_to_paid_time": "",
    "notification_tolerance": "",
    "app_permission_tolerance": "",
    "login_preference": "",
    "privacy_sensitivity": "",
    "tech_savviness": 0
  },
  "purchase": {
    "brand_loyalty": "",
    "complaint_style": "",
    "referral_trust": "",
    "ad_response": "",
    "discount_response": "",
    "free_trial_behavior": "",
    "comparison_tendency": "",
    "unused_subscription_retention": "",
    "subscription_cancel_timing": "",
    "secondhand_tendency": ""
  },
  "relationships": {
    "close_friends_count": 0,
    "contact_frequency": "",
    "family_relationship": "",
    "colleague_relationship": "",
    "mentor_presence": "",
    "online_community_participation": "",
    "offline_community_participation": "",
    "advice_seeking_frequency": "",
    "belonging_desire": "",
    "leadership_tendency": ""
  },
  "psychology": {
    "decision_making_style": "",
    "risk_tolerance": "",
    "perfectionism": 0,
    "patience_level": 0,
    "change_acceptance": "",
    "self_efficacy": 0,
    "failure_response": "",
    "motivation_type": "",
    "burnout_experience": "",
    "future_anxiety": 0,
    "loneliness_level": 0,
    "recognition_need": 0,
    "creativity_level": 0,
    "humor_sense": ""
  },
  "values": {
    "goal_1year": "",
    "goal_5year": "",
    "life_priority": "",
    "work_life_balance": "",
    "definition_of_success": "",
    "definition_of_happiness": "",
    "biggest_fear": "",
    "biggest_desire": "",
    "abandoned_dream": "",
    "life_satisfaction": 0
  }
}`;
}