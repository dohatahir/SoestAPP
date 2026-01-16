CREATE TABLE IF NOT EXISTS slide_folder
(
    id          UUID PRIMARY KEY,
    name        VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(500)
    );

ALTER TABLE stele_screensaver_slide
    ADD COLUMN IF NOT EXISTS folder_id UUID NULL;

CREATE TABLE IF NOT EXISTS screensaver_folder_selections
(
    screensaver_id UUID NOT NULL REFERENCES stele_screensaver (id) ON DELETE CASCADE,
    folder_id      UUID NOT NULL REFERENCES slide_folder (id)        ON DELETE CASCADE,
    weight         INT  NOT NULL,
    CONSTRAINT pk_screensaver_folder_selections PRIMARY KEY (screensaver_id, folder_id),
    CONSTRAINT chk_weight_positive CHECK (weight > 0)
    );

DO
$$
DECLARE
r             RECORD;
    v_folder_id   UUID;
    v_folder_name TEXT;
    col_exists    BOOLEAN;
BEGIN
SELECT EXISTS(
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stele_screensaver_slide'
      AND column_name = 'screensaver_id'
) INTO col_exists;

FOR r IN
SELECT s.id AS screensaver_id
FROM stele_screensaver s
WHERE EXISTS (
    SELECT 1
    FROM stele_screensaver_slide sl
    WHERE sl.folder_id IS NULL
      AND (col_exists)
)
    LOOP
        v_folder_id := gen_random_uuid();
v_folder_name := 'Imported ' || r.screensaver_id::text;

INSERT INTO slide_folder(id, name, description)
VALUES (
           v_folder_id,
           v_folder_name,
           'Auto-imported folder for existing screensaver ' || r.screensaver_id::text
       )
    ON CONFLICT (name) DO NOTHING;

IF col_exists THEN
            EXECUTE $SQL$
UPDATE stele_screensaver_slide
SET folder_id = $1
WHERE screensaver_id = $2
  AND folder_id IS NULL
    $SQL$ USING v_folder_id, r.screensaver_id;
END IF;

INSERT INTO screensaver_folder_selections(screensaver_id, folder_id, weight)
VALUES (r.screensaver_id, v_folder_id, 100)
    ON CONFLICT (screensaver_id, folder_id) DO NOTHING;
END LOOP;
END
$$;

ALTER TABLE stele_screensaver_slide
    ALTER COLUMN folder_id SET NOT NULL;

DO
$$
BEGIN
    IF EXISTS (SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'stele_screensaver_slide'
                 AND column_name = 'screensaver_id') THEN
ALTER TABLE stele_screensaver_slide
DROP COLUMN screensaver_id;
END IF;
END
$$;

ALTER TABLE stele_screensaver_slide
    ADD CONSTRAINT fk_stele_slide_folder
        FOREIGN KEY (folder_id) REFERENCES slide_folder (id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_slide_folder_id
    ON stele_screensaver_slide (folder_id);


CREATE INDEX IF NOT EXISTS idx_screensaver_folder_selections_screensaver
    ON screensaver_folder_selections (screensaver_id);

CREATE INDEX IF NOT EXISTS idx_screensaver_folder_selections_folder
    ON screensaver_folder_selections (folder_id);


ALTER TABLE screensaver_folder_selections
    ADD COLUMN IF NOT EXISTS position INTEGER,
    ADD COLUMN IF NOT EXISTS take_count INTEGER;

UPDATE screensaver_folder_selections
SET take_count = COALESCE(take_count, GREATEST(weight, 1)),
    position   = COALESCE(position, 0);

ALTER TABLE screensaver_folder_selections
    ALTER COLUMN take_count SET NOT NULL,
ALTER COLUMN position   SET NOT NULL;

ALTER TABLE screensaver_folder_selections
DROP COLUMN IF EXISTS weight;

CREATE INDEX IF NOT EXISTS idx_sfs_screensaver ON screensaver_folder_selections (screensaver_id);
CREATE INDEX IF NOT EXISTS idx_sfs_position    ON screensaver_folder_selections (screensaver_id, position);

ALTER TABLE screensaver_folder_selections
    ADD CONSTRAINT chk_sfs_take_count_positive CHECK (take_count > 0);

ALTER TABLE screensaver_folder_selections
DROP CONSTRAINT IF EXISTS pk_screensaver_folder_selections;

ALTER TABLE screensaver_folder_selections
    ADD COLUMN IF NOT EXISTS position INTEGER;

UPDATE screensaver_folder_selections s
SET position = t.rn - 1
    FROM (
  SELECT screensaver_id, folder_id, take_count,
         ROW_NUMBER() OVER (PARTITION BY screensaver_id ORDER BY folder_id) AS rn
  FROM screensaver_folder_selections
) t
WHERE s.position IS NULL
  AND s.screensaver_id = t.screensaver_id
  AND s.folder_id      = t.folder_id
  AND s.take_count     = t.take_count;

ALTER TABLE screensaver_folder_selections
    ALTER COLUMN position SET NOT NULL;

ALTER TABLE screensaver_folder_selections
    ADD CONSTRAINT pk_screensaver_folder_selections
        PRIMARY KEY (screensaver_id, position);

CREATE INDEX IF NOT EXISTS idx_sfs_screensaver ON screensaver_folder_selections (screensaver_id);

CREATE INDEX IF NOT EXISTS idx_sfs_position ON screensaver_folder_selections (screensaver_id, position);

CREATE INDEX IF NOT EXISTS idx_sfs_folder ON screensaver_folder_selections (folder_id);

ALTER TABLE stele_screensaver_slide
    ADD COLUMN IF NOT EXISTS sort_index INT;

WITH ranked AS (
    SELECT id,
           ROW_NUMBER() OVER (PARTITION BY folder_id ORDER BY id) - 1 AS rn
    FROM stele_screensaver_slide
)
UPDATE stele_screensaver_slide s
SET sort_index = r.rn
    FROM ranked r
WHERE r.id = s.id;

ALTER TABLE stele_screensaver_slide
    ALTER COLUMN sort_index SET NOT NULL,
ALTER COLUMN sort_index SET DEFAULT 0;

