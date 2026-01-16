ALTER TABLE event_occurrence
    ADD CONSTRAINT unique_external_id UNIQUE (external_id);