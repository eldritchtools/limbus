CREATE TYPE target_type_enum AS ENUM (
  'build',
  'collection',
  'md_plan',
  'fixed',
  'encounter',
  'encounter_clear_record'
);

CREATE TABLE fixed_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT
);

INSERT INTO fixed_pages (slug, title) VALUES ('daily-random', 'Daily Random Team');
INSERT INTO fixed_pages (slug, title) VALUES ('upcoming', 'Release History');

CREATE TYPE encounter_category_enum AS ENUM (
  'story',
  'md',
  'reflectrial',
  'luxcavation',
  'schema'
);

CREATE TABLE encounters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category encounter_category_enum NOT NULL,
  slug TEXT UNIQUE NOT NULL
);

INSERT INTO encounters (category, slug) VALUES ('reflectrial'::encounter_category_enum, '9.5-1');