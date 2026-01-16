ALTER TABLE event
    ADD COLUMN IF NOT EXISTS api_source TEXT;

WITH chosen AS (SELECT esc.event_id,
                       sc.api_source,
                       ROW_NUMBER() OVER (
      PARTITION BY esc.event_id
      ORDER BY sc.api_source ASC
    ) AS rn
                FROM event_source_category esc
                         JOIN source_category sc
                              ON sc.id = esc.source_category_id
                WHERE sc.type = 'EVENTS'
                  AND sc.api_source IS NOT NULL
                  AND sc.api_source <> '')
UPDATE event e
SET api_source = c.api_source FROM chosen c
WHERE e.id = c.event_id
  AND c.rn = 1;

UPDATE event
SET api_source = ''
WHERE api_source IS NULL;
