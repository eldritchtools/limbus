CREATE TYPE community_asset_type AS ENUM ('emoji', 'emote', 'sticker');

CREATE TABLE community_assets (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  type community_asset_type NOT NULL,
  prefix TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '',
  search_vector TSVECTOR,
  created_at TIMESTAMP DEFAULT NOW(),
  is_deleted BOOLEAN DEFAULT FALSE
);

CREATE INDEX community_assets_search_emote_idx
ON community_assets USING GIN (search_vector)
WHERE type = 'emote'::community_asset_type AND is_deleted = false;

CREATE INDEX community_assets_search_sticker_idx
ON community_assets USING GIN (search_vector)
WHERE type = 'sticker'::community_asset_type AND is_deleted = false;

CREATE INDEX community_assets_created_at_idx
ON community_assets (type, created_at DESC)
WHERE is_deleted = false;

CREATE INDEX community_assets_user_idx
ON community_assets (user_id, type, created_at DESC)
WHERE is_deleted = false;

CREATE INDEX community_assets_type_prefix_idx
ON community_assets (type, prefix)
WHERE is_deleted = false;

CREATE INDEX community_assets_active_idx
ON community_assets (type)
WHERE is_deleted = false;

ALTER TABLE community_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read community assets"
ON community_assets
FOR SELECT
USING (true);

CREATE POLICY "authenticated insert community assets"
ON community_assets
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "owner update community assets"
ON community_assets
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "no hard delete of community assets"
ON community_assets
FOR DELETE
USING (false);

CREATE OR REPLACE FUNCTION create_community_asset_v2(
  p_id TEXT,
  p_type community_asset_type,
  p_prefix TEXT,
  p_keywords TEXT
)
RETURNS VOID AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_vector TSVECTOR;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM auth.users
    WHERE id = v_uid
      AND created_at > NOW() - INTERVAL '14 days'
  ) THEN
    RAISE EXCEPTION 'Account must be at least 14 days old to upload assets';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.user_moderation
    WHERE user_id = v_uid
      AND asset_upload_disabled_until > NOW()
  ) THEN
    RAISE EXCEPTION 'Asset uploads disabled';
  END IF;

  v_vector := to_tsvector(
    'english',
    coalesce(p_prefix,'') || ' ' || coalesce(p_keywords,'')
  );

  INSERT INTO community_assets (
    id,
    user_id,
    type,
    prefix,
    keywords,
    search_vector
  )
  VALUES (
    p_id,
    v_uid,
    p_type,
    p_prefix,
    p_keywords,
    v_vector
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION update_community_asset(
  p_id TEXT,
  p_prefix TEXT,
  p_keywords TEXT
)
RETURNS VOID AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_vector TSVECTOR;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  UPDATE community_assets
  SET
    prefix = p_prefix,
    keywords = p_keywords,
    search_vector = to_tsvector(
      'english',
      coalesce(p_prefix,'') || ' ' || coalesce(p_keywords,'')
    )
  WHERE id = p_id
    AND user_id = v_uid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION search_community_assets_v4(
  p_query TEXT,
  p_type community_asset_type DEFAULT NULL,
  p_include_keywords BOOLEAN DEFAULT FALSE,
  p_limit INT DEFAULT 50
)
RETURNS TABLE (
  id TEXT,
  prefix TEXT,
  keywords TEXT
) AS $$
DECLARE
  q TSQUERY;
  q_any TSQUERY;
  word TEXT;
BEGIN
  q := plainto_tsquery('english', p_query);

  FOREACH word IN ARRAY regexp_split_to_array(p_query, '\s+')
  LOOP
    IF word <> '' THEN
      IF q_any IS NULL THEN
        q_any := plainto_tsquery('english', word);
      ELSE
        q_any := q_any || plainto_tsquery('english', word);
      END IF;
    END IF;
  END LOOP;

  RETURN QUERY
  SELECT
    a.id,
    a.prefix,
    CASE WHEN p_include_keywords THEN a.keywords ELSE NULL END
  FROM community_assets a
  WHERE
    (
      a.search_vector @@ q_any
      OR a.prefix ILIKE p_query || '%'
      OR a.prefix ILIKE '%' || p_query || '%'
      OR EXISTS (
        SELECT 1
        FROM regexp_split_to_table(p_query, '\s+') AS term
        WHERE term <> '' AND a.keywords ILIKE '%' || term || '%'
      )
    )
    AND NOT a.is_deleted
    AND (p_type IS NULL OR a.type = p_type)
  ORDER BY
    (
      CASE
        WHEN a.prefix ILIKE p_query THEN 1.0
        WHEN a.prefix ILIKE p_query || '%' THEN 0.6
        WHEN a.prefix ILIKE '%' || p_query || '%' THEN 0.3
        ELSE 0
      END
      + ts_rank(a.search_vector, q_any)
    ) DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX community_assets_keywords_trgm_idx
ON community_assets USING GIN (keywords gin_trgm_ops);

CREATE OR REPLACE FUNCTION get_community_asset_keywords(
  p_type community_asset_type,
  p_min_count INT DEFAULT 3,
  p_examples INT DEFAULT 3,
  p_limit INT DEFAULT 30
)
RETURNS TABLE (
  keyword TEXT,
  asset_count BIGINT,
  examples TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  WITH asset_keywords AS (
    SELECT
      a.id,
      LOWER(TRIM(k.keyword)) AS keyword
    FROM community_assets a
    CROSS JOIN LATERAL
      UNNEST(STRING_TO_ARRAY(a.keywords, ',')) AS k(keyword)
    WHERE
      a.type = p_type
      AND NOT a.is_deleted
      AND TRIM(k.keyword) <> ''
  ),

  keyword_counts AS (
    SELECT
      ak.keyword,
      COUNT(DISTINCT ak.id) AS asset_count
    FROM asset_keywords ak
    GROUP BY ak.keyword
    HAVING COUNT(DISTINCT ak.id) >= p_min_count
  ),

  selected_keywords AS (
    SELECT
      kc.keyword,
      kc.asset_count,
      CASE
        WHEN kc.asset_count >= 20 THEN 1
        WHEN kc.asset_count >= 10 THEN 2
        ELSE 3
      END AS popularity_tier
    FROM keyword_counts kc
    ORDER BY
      popularity_tier,
      RANDOM()
    LIMIT p_limit
  )

  SELECT
    sk.keyword,
    sk.asset_count,
    examples.ids
  FROM selected_keywords sk

  CROSS JOIN LATERAL (
    SELECT ARRAY(
      SELECT ak.id
      FROM asset_keywords ak
      WHERE ak.keyword = sk.keyword
      ORDER BY RANDOM()
      LIMIT p_examples
    ) AS ids
  ) examples

  ORDER BY
    sk.popularity_tier,
    RANDOM();

END;
$$ LANGUAGE plpgsql;