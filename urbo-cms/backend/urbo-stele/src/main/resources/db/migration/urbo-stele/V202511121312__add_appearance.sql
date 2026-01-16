ALTER TABLE stele_configuration
    ADD COLUMN logo_top_right_url VARCHAR(2048),
  ADD COLUMN logo_top_right_type     VARCHAR(50),
  ADD COLUMN logo_top_right_filename VARCHAR(255),
  ADD COLUMN background_url          VARCHAR(2048),
  ADD COLUMN background_type         VARCHAR(50),
  ADD COLUMN background_filename     VARCHAR(255);

CREATE TABLE stele_appearance_sponsor_logo
(
    stele_configuration_id UUID          NOT NULL,
    position               INT           NOT NULL,
    media_url              VARCHAR(2048) NOT NULL,
    media_type             VARCHAR(50)   NOT NULL,
    media_filename         VARCHAR(255)  NOT NULL,
    PRIMARY KEY (stele_configuration_id, position),
    CONSTRAINT fk_appearance_sponsor_config
        FOREIGN KEY (stele_configuration_id)
            REFERENCES stele_configuration (id)
            ON DELETE CASCADE
);
