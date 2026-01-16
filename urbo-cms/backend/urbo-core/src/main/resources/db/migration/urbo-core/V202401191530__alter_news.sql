delete from news;
alter table news drop column source_id;
ALTER TABLE news ADD COLUMN source text not null;
