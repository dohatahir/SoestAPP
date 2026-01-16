CREATE TABLE content_page
(
    id                     UUID PRIMARY KEY,
    type                   VARCHAR(50) NOT NULL,
    stele_configuration_id UUID        NOT NULL,
    position               INTEGER     NOT NULL,

    CONSTRAINT fk_content_page_stele_configuration
        FOREIGN KEY (stele_configuration_id)
            REFERENCES stele_configuration (id)
            ON DELETE CASCADE
);

CREATE INDEX idx_content_page_stele_config
    ON content_page (stele_configuration_id);

CREATE TABLE content_page_i18n
(
    content_page_id UUID       NOT NULL,
    position        INTEGER    NOT NULL,
    language        VARCHAR(5) NOT NULL,
    title           TEXT       NOT NULL,
    content_html     TEXT       NOT NULL,

    CONSTRAINT pk_content_page_i18n
        PRIMARY KEY (content_page_id, position),

    CONSTRAINT fk_content_page_i18n_content_page
        FOREIGN KEY (content_page_id)
            REFERENCES content_page (id)
            ON DELETE CASCADE
);

