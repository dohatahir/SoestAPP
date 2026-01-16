CREATE TABLE stele_screensaver
(
    id             UUID PRIMARY KEY,
    slide_duration NUMERIC NOT NULL
);

CREATE TABLE stele_screensaver_slide
(
    id                  UUID PRIMARY KEY,
    url                 TEXT NOT NULL,
    media_file_type     TEXT NOT NULL,
    media_file_filename TEXT NOT NULL,
    screensaver_id      UUID NOT NULL,
    FOREIGN KEY (screensaver_id) REFERENCES stele_screensaver (id) ON DELETE CASCADE
);

CREATE TABLE stele_configuration
(
    id             UUID PRIMARY KEY,
    visible        BOOLEAN NOT NULL DEFAULT TRUE,
    name           TEXT    NOT NULL,
    ticker_enabled BOOLEAN NOT NULL,
    ticker_filter  TEXT    NOT NULL,
    screensaver_id UUID    NOT NULL UNIQUE,
    FOREIGN KEY (screensaver_id) REFERENCES stele_screensaver (id)
);

CREATE TABLE stele_widget
(
    id                     UUID PRIMARY KEY,
    geometry               TEXT NOT NULL,
    position               INT  NOT NULL,
    type                   TEXT NOT NULL,
    filter                 TEXT NOT NULL,
    stele_configuration_id UUID NOT NULL,
    FOREIGN KEY (stele_configuration_id) REFERENCES stele_configuration (id) ON DELETE CASCADE
);

CREATE TABLE stele
(
    id                     UUID PRIMARY KEY,
    name                   TEXT             NOT NULL,
    visible                BOOLEAN          NOT NULL DEFAULT TRUE,
    geolocation_latitude   DOUBLE PRECISION NOT NULL,
    geolocation_longitude  DOUBLE PRECISION NOT NULL,
    stele_configuration_id UUID             NOT NULL,
    FOREIGN KEY (stele_configuration_id) REFERENCES stele_configuration (id)
);