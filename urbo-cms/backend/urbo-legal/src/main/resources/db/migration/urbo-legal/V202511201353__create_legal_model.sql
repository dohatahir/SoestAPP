CREATE TABLE legal_page
(
    id   UUID NOT NULL,
    type TEXT NOT NULL,

    CONSTRAINT pk_legal_page PRIMARY KEY (id),

    CONSTRAINT uq_legal_page_type UNIQUE (type)
);

CREATE TABLE legal_page_i18n
(
    legal_page_id UUID    NOT NULL,
    position      INTEGER NOT NULL,
    language      TEXT    NOT NULL,
    title         TEXT    NOT NULL,
    content_html  TEXT    NOT NULL,

    CONSTRAINT pk_legal_page_i18n PRIMARY KEY (legal_page_id, position),

    CONSTRAINT fk_legal_page_i18n_legal_page
        FOREIGN KEY (legal_page_id)
            REFERENCES legal_page (id)
            ON DELETE CASCADE
);

ALTER TABLE legal_page_i18n
    ADD CONSTRAINT uq_legal_page_i18n_page_language
        UNIQUE (legal_page_id, language);


CREATE INDEX idx_legal_page_type
    ON legal_page (type);

CREATE INDEX idx_legal_page_i18n_language
    ON legal_page_i18n (language);
