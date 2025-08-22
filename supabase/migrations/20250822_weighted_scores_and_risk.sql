-- Create or replace weighted domain scores per partner
CREATE OR REPLACE VIEW v_partner_domain_scores AS
WITH scored AS (
  SELECT
    cm.couple_id,
    cm.user_id,
    cm.label AS partner_label,
    q.domain,
    q.weight,
    CASE
      WHEN q.qtype IN ('likert','multi') THEN r.value_numeric
      ELSE NULL
    END AS value_raw
  FROM couple_members cm
  JOIN submissions s ON s.user_id = cm.user_id AND s.status = 'complete'
  JOIN responses r ON r.submission_id = s.id
  JOIN questions q ON q.id = r.question_id
)
SELECT
  couple_id,
  user_id,
  partner_label,
  domain,
  COALESCE(
    ROUND(
      SUM( (((value_raw::numeric - 1) / 4) * 100) * NULLIF(weight,0) )
      / NULLIF(SUM(NULLIF(weight,0)), 0)
      , 2
    ),
    0
  ) AS score_0_100
FROM scored
WHERE value_raw IS NOT NULL
GROUP BY couple_id, user_id, partner_label, domain;

-- Create or replace couple risk index with domain weighting and gaps
CREATE OR REPLACE VIEW v_couple_risk_index AS
WITH partner_scores AS (
  SELECT * FROM v_partner_domain_scores
),
domain_pairs AS (
  SELECT
    psA.couple_id,
    psA.domain,
    psA.score_0_100 AS score_a,
    psB.score_0_100 AS score_b
  FROM partner_scores psA
  JOIN partner_scores psB
    ON psA.couple_id = psB.couple_id AND psA.domain = psB.domain
  WHERE psA.partner_label = 'A' AND psB.partner_label = 'B'
),
domain_stats AS (
  SELECT
    couple_id,
    domain,
    (score_a + score_b) / 2.0 AS domain_avg,
    ABS(score_a - score_b) AS domain_gap,
    CASE domain
      WHEN 'safety' THEN 3.0
      WHEN 'trust' THEN 2.0
      WHEN 'sexual_intimacy' THEN 2.0
      WHEN 'substance_use' THEN 2.0
      WHEN 'conflict' THEN 1.5
      WHEN 'repair' THEN 1.5
      WHEN 'mental_health' THEN 1.5
      ELSE 1.0
    END AS domain_weight
  FROM domain_pairs
),
agg AS (
  SELECT
    couple_id,
    SUM((100 - domain_avg) * domain_weight) / NULLIF(SUM(domain_weight), 0) AS weighted_deficit,
    AVG(domain_gap) AS avg_gap
  FROM domain_stats
  GROUP BY couple_id
)
SELECT
  couple_id,
  LEAST(100, GREATEST(0, ROUND(weighted_deficit + (COALESCE(avg_gap,0) * 0.5), 2))) AS risk_index_0_100
FROM agg;

