CREATE TABLE source_category_api_sources
(
    source_category_name VARCHAR(255) NOT NULL,
    api_source           VARCHAR(255) NOT NULL,
    PRIMARY KEY (source_category_name, api_source),
    FOREIGN KEY (source_category_name) REFERENCES source_category (name)
);