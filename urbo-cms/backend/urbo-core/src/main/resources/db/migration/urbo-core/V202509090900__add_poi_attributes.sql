ALTER TABLE parking_area ALTER COLUMN capacity_total DROP NOT NULL;
ALTER TABLE parking_area ALTER COLUMN capacity_remaining DROP NOT NULL;
ALTER TABLE parking_area ALTER COLUMN capacity_modified_at DROP NOT NULL;


alter table poi add column description text;
alter table poi add column copyright text;
alter table poi add column accessibility_level text not null default 'NOT_ACCESSIBLE';
alter table poi add column accessibility_info text;


alter table poi add column image_source text;

alter table poi add column image_thumbnail_filename text;
alter table poi add column image_thumbnail_width int;
alter table poi add column image_thumbnail_height int;

alter table poi add column image_high_res_filename text;
alter table poi add column image_high_res_width int;
alter table poi add column image_high_res_height int;

alter table poi add column image_description text;

alter table poi add column image_copyright_holder text;