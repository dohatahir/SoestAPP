CREATE TABLE source_category_new
(
    id          UUID PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    type        VARCHAR(50)  NOT NULL,
    api_source  VARCHAR(100) NOT NULL,
    category_id UUID         NULL,
    CONSTRAINT uq_source_category_name_api_type UNIQUE (name, api_source, type),
    CONSTRAINT fk_source_category_new_category FOREIGN KEY (category_id) REFERENCES category (id)
);

INSERT INTO source_category_new (id, name, type, api_source, category_id)
SELECT gen_random_uuid(), sc.name, sc.type, scas.api_source, sc.category_id
FROM source_category sc
         JOIN source_category_api_sources scas
              ON scas.source_category_name = sc.name;

INSERT INTO source_category_new (id, name, type, api_source, category_id)
SELECT gen_random_uuid(), sc.name, sc.type, 'legacy', sc.category_id
FROM source_category sc
         LEFT JOIN source_category_api_sources scas
                   ON scas.source_category_name = sc.name
WHERE scas.source_category_name IS NULL;

ALTER TABLE source_category
    RENAME TO source_category_old;
ALTER TABLE source_category_new
    RENAME TO source_category;

DROP TABLE source_category_api_sources;

CREATE INDEX idx_source_category_type ON source_category (type);
CREATE INDEX idx_source_category_category_id ON source_category (category_id);
CREATE INDEX idx_source_category_name ON source_category (name);
CREATE INDEX idx_source_category_api_source ON source_category (api_source);

ALTER TABLE event_source_category
    ADD COLUMN IF NOT EXISTS source_category_id UUID;

UPDATE event_source_category esc
SET source_category_id = sc.id
FROM source_category sc
WHERE sc.name = esc.source_category_name
  AND esc.source_category_id IS NULL;

ALTER TABLE event_source_category
    DROP CONSTRAINT IF EXISTS event_source_category_pkey;

ALTER TABLE event_source_category
    ADD CONSTRAINT event_source_category_pkey
        PRIMARY KEY (event_id, source_category_id);

ALTER TABLE event_source_category
    DROP CONSTRAINT IF EXISTS fk_event_source_category_sc;

ALTER TABLE event_source_category
    ADD CONSTRAINT fk_event_source_category_sc
        FOREIGN KEY (source_category_id) REFERENCES source_category (id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_event_source_category_event_id ON event_source_category (event_id);
CREATE INDEX IF NOT EXISTS idx_event_source_category_sc_id ON event_source_category (source_category_id);

ALTER TABLE event_source_category
    DROP COLUMN IF EXISTS source_category_name;

ALTER TABLE event_source_category
    ALTER COLUMN source_category_id SET NOT NULL;

ALTER TABLE news_source_category
    ADD COLUMN IF NOT EXISTS source_category_id UUID;

UPDATE news_source_category nsc
SET source_category_id = sc.id
FROM source_category sc
WHERE sc.name = nsc.source_category_name
  AND nsc.source_category_id IS NULL;

ALTER TABLE news_source_category
    DROP CONSTRAINT IF EXISTS news_source_category_pkey;

ALTER TABLE news_source_category
    ADD CONSTRAINT news_source_category_pkey
        PRIMARY KEY (news_id, source_category_id);

ALTER TABLE news_source_category
    DROP CONSTRAINT IF EXISTS fk_news_source_category_sc;

ALTER TABLE news_source_category
    ADD CONSTRAINT fk_news_source_category_sc
        FOREIGN KEY (source_category_id) REFERENCES source_category (id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_news_source_category_news_id ON news_source_category (news_id);
CREATE INDEX IF NOT EXISTS idx_news_source_category_sc_id ON news_source_category (source_category_id);

ALTER TABLE news_source_category
    DROP COLUMN IF EXISTS source_category_name;

ALTER TABLE news_source_category
    ALTER COLUMN source_category_id SET NOT NULL;

ALTER TABLE poi_source_category
    ADD COLUMN IF NOT EXISTS source_category_id UUID;

UPDATE poi_source_category psc
SET source_category_id = sc.id
FROM source_category sc
WHERE sc.name = psc.source_category_name
  AND psc.source_category_id IS NULL;

ALTER TABLE poi_source_category
    DROP CONSTRAINT IF EXISTS poi_source_category_pkey;

ALTER TABLE poi_source_category
    ADD CONSTRAINT poi_source_category_pkey
        PRIMARY KEY (poi_id, source_category_id);

ALTER TABLE poi_source_category
    DROP CONSTRAINT IF EXISTS fk_poi_source_category_sc;

ALTER TABLE poi_source_category
    ADD CONSTRAINT fk_poi_source_category_sc
        FOREIGN KEY (source_category_id) REFERENCES source_category (id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_poi_source_category_poi_id ON poi_source_category (poi_id);
CREATE INDEX IF NOT EXISTS idx_poi_source_category_sc_id ON poi_source_category (source_category_id);

ALTER TABLE poi_source_category
    DROP COLUMN IF EXISTS source_category_name;

ALTER TABLE poi_source_category
    ALTER COLUMN source_category_id SET NOT NULL;

DROP TABLE source_category_old;
