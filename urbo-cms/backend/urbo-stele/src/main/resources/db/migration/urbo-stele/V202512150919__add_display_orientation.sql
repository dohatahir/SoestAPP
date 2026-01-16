ALTER TABLE stele_configuration
    ADD COLUMN display_orientation TEXT;

UPDATE stele_configuration
SET display_orientation = 'PORTRAIT'
WHERE display_orientation IS NULL;

ALTER TABLE stele_configuration
    ALTER COLUMN display_orientation SET DEFAULT 'PORTRAIT';

ALTER TABLE stele_configuration
    ALTER COLUMN display_orientation SET NOT NULL;

ALTER TABLE stele_configuration
    ADD CONSTRAINT chk_stele_configuration_display_orientation
        CHECK (display_orientation IN ('PORTRAIT', 'LANDSCAPE'));
