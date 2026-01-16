CREATE TABLE IF NOT EXISTS contact(
    id uuid PRIMARY KEY,
    name TEXT NOT NULL,
    number TEXT NULL,
    mobile_number TEXT NULL,
    email TEXT NULL,
    office TEXT NULL,
    office_times TEXT NULL,
    description TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_contacts_name ON contact (name);
