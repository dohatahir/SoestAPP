ALTER TABLE parking_area ALTER COLUMN capacity_total DROP NOT NULL;
ALTER TABLE parking_area ALTER COLUMN capacity_remaining DROP NOT NULL;
ALTER TABLE parking_area ALTER COLUMN capacity_modified_at DROP NOT NULL;
