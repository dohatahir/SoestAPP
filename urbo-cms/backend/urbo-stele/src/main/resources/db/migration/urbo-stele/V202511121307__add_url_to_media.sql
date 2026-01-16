ALTER TABLE stele_screensaver_slide
    ADD COLUMN media_file_url VARCHAR(2048);

UPDATE stele_screensaver_slide
SET media_file_url = url
WHERE media_file_url IS NULL;

ALTER TABLE stele_screensaver_slide
    ALTER COLUMN media_file_url SET NOT NULL;

ALTER TABLE stele_screensaver_slide
DROP COLUMN url;
