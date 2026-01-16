-- Direct SQL script to populate Hamburg data
-- This bypasses the backend services and inserts data directly into the database
-- Run with: Get-Content scripts/populate-hamburg-data.sql | docker exec -i urbo-backend-postgres psql -U postgres -d urbo

-- Generate UUIDs for Hamburg data
DO $$
DECLARE
    event_id_1 UUID := gen_random_uuid();
    event_id_2 UUID := gen_random_uuid();
    event_id_3 UUID := gen_random_uuid();
    event_id_4 UUID := gen_random_uuid();
    occ_id_1 UUID := gen_random_uuid();
    occ_id_2 UUID := gen_random_uuid();
    occ_id_3 UUID := gen_random_uuid();
    occ_id_4 UUID := gen_random_uuid();
    news_id_1 UUID := gen_random_uuid();
    news_id_2 UUID := gen_random_uuid();
    news_id_3 UUID := gen_random_uuid();
    news_id_4 UUID := gen_random_uuid();
    parking_id_1 UUID := gen_random_uuid();
    parking_id_2 UUID := gen_random_uuid();
    parking_id_3 UUID := gen_random_uuid();
    poi_id_1 UUID := gen_random_uuid();
    poi_id_2 UUID := gen_random_uuid();
    poi_id_3 UUID := gen_random_uuid();
    poi_id_4 UUID := gen_random_uuid();
    citizen_id_1 UUID := gen_random_uuid();
    citizen_id_2 UUID := gen_random_uuid();
    citizen_id_3 UUID := gen_random_uuid();
    citizen_id_4 UUID := gen_random_uuid();
    citizen_id_5 UUID := gen_random_uuid();
    -- Category IDs
    category_verkehr_id UUID := gen_random_uuid();
    category_klima_id UUID := gen_random_uuid();
    category_kultur_id UUID := gen_random_uuid();
    category_mobilitat_id UUID := gen_random_uuid();
    -- Source category IDs (these link categories to the source)
    source_cat_verkehr_id UUID := gen_random_uuid();
    source_cat_klima_id UUID := gen_random_uuid();
    source_cat_kultur_id UUID := gen_random_uuid();
    source_cat_mobilitat_id UUID := gen_random_uuid();
BEGIN

-- ============================================
-- EVENTS
-- ============================================

-- Event 1: Hamburg Hafengeburtstag
INSERT INTO event (id, title, sub_title, description,
                   location_location_name, location_street_address, location_postal_code, location_city,
                   location_coordinates_latitude, location_coordinates_longitude, offer_url, api_source)
VALUES (event_id_1,
        'Hamburg Hafengeburtstag',
        'Hamburg Port Anniversary Festival',
        'Das größte Hafenfest der Welt mit über 1 Million Besuchern. Schiffe aus aller Welt, Live-Musik, kulinarische Spezialitäten und ein großes Feuerwerk.',
        'Hamburger Hafen',
        'Landungsbrücken',
        '20359',
        'Hamburg',
        53.5488,
        9.9784,
        'https://www.hamburg.de/hafengeburtstag',
        'hamburg-events');

INSERT INTO event_occurrence (id, event_id, external_id, status, start_at, end_at, date_created, source, visible)
VALUES (occ_id_1, event_id_1, 'hafengeburtstag-2025-1', 'SCHEDULED', '2025-05-09 10:00:00+00', '2025-05-11 23:00:00+00', NOW(), 'hamburg-events', true);

INSERT INTO event_categories (event_id, category) VALUES (event_id_1, 'Festival'), (event_id_1, 'Kultur');

-- Event 2: Hamburg DOM
INSERT INTO event (id, title, sub_title, description,
                   location_location_name, location_street_address, location_postal_code, location_city,
                   location_coordinates_latitude, location_coordinates_longitude, api_source)
VALUES (event_id_2,
        'Hamburg DOM',
        'Norddeutschlands größtes Volksfest',
        'Dreimal im Jahr findet der Hamburger DOM statt - ein Volksfest mit Fahrgeschäften, Ständen und kulinarischen Köstlichkeiten.',
        'Heiligengeistfeld',
        'Heiligengeistfeld',
        '20359',
        'Hamburg',
        53.5547,
        9.9784,
        'hamburg-events');

INSERT INTO event_occurrence (id, event_id, external_id, status, start_at, end_at, date_created, source, visible)
VALUES (occ_id_2, event_id_2, 'dom-2025-spring', 'SCHEDULED', '2025-03-21 14:00:00+00', '2025-04-13 23:00:00+00', NOW(), 'hamburg-events', true);

INSERT INTO event_categories (event_id, category) VALUES (event_id_2, 'Festival'), (event_id_2, 'Unterhaltung');

-- Event 3: Elbphilharmonie Konzert
INSERT INTO event (id, title, sub_title, description,
                   location_location_name, location_street_address, location_postal_code, location_city,
                   location_coordinates_latitude, location_coordinates_longitude, api_source)
VALUES (event_id_3,
        'Elbphilharmonie Konzert',
        'Klassische Musik in der Elbphilharmonie',
        'Genießen Sie ein Konzert in einem der schönsten Konzerthäuser der Welt.',
        'Elbphilharmonie',
        'Platz der Deutschen Einheit 1',
        '20457',
        'Hamburg',
        53.5414,
        9.9842,
        'hamburg-events');

INSERT INTO event_occurrence (id, event_id, external_id, status, start_at, end_at, date_created, source, visible)
VALUES (occ_id_3, event_id_3, 'elbphilharmonie-2025-1', 'SCHEDULED', '2025-06-15 19:30:00+00', '2025-06-15 22:00:00+00', NOW(), 'hamburg-events', true);

INSERT INTO event_categories (event_id, category) VALUES (event_id_3, 'Musik'), (event_id_3, 'Kultur');

-- Event 4: Hamburg Marathon
INSERT INTO event (id, title, sub_title, description,
                   location_location_name, location_street_address, location_postal_code, location_city,
                   location_coordinates_latitude, location_coordinates_longitude, api_source)
VALUES (event_id_4,
        'Hamburg Marathon',
        'Hamburg Marathon 2025',
        'Laufen Sie durch die schönsten Ecken Hamburgs beim jährlichen Marathon.',
        'Rathausmarkt',
        'Rathausmarkt',
        '20095',
        'Hamburg',
        53.5506,
        9.9934,
        'hamburg-events');

INSERT INTO event_occurrence (id, event_id, external_id, status, start_at, end_at, date_created, source, visible)
VALUES (occ_id_4, event_id_4, 'marathon-2025', 'SCHEDULED', '2025-04-27 08:00:00+00', '2025-04-27 15:00:00+00', NOW(), 'hamburg-events', true);

INSERT INTO event_categories (event_id, category) VALUES (event_id_4, 'Sport');

-- ============================================
-- NEWS
-- ============================================

INSERT INTO news (id, external_id, title, date, modified, content, link, visible, highlight, source)
VALUES 
(news_id_1, 'hamburg-news-1', 'Neue Radwege in Hamburg eröffnet', NOW(), NOW(),
 'Die Stadt Hamburg hat heute mehrere neue Radwege eröffnet, um die Fahrradinfrastruktur weiter zu verbessern. Die neuen Wege verbinden wichtige Stadtteile und machen das Radfahren sicherer und komfortabler.',
 'https://www.hamburg.de/radwege', true, false, 'hamburg-news'),
 
(news_id_2, 'hamburg-news-2', 'Klimaschutzprojekt in Hamburg gestartet', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day',
 'Hamburg startet ein neues großes Klimaschutzprojekt. Die Stadt investiert in erneuerbare Energien und will bis 2030 klimaneutral werden. Verschiedene Maßnahmen wurden bereits umgesetzt.',
 'https://www.hamburg.de/klimaschutz', true, false, 'hamburg-news'),
 
(news_id_3, 'hamburg-news-3', 'Kulturzentrum eröffnet neue Ausstellung', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days',
 'Das neue Kulturzentrum in der Speicherstadt eröffnet eine Ausstellung zeitgenössischer Kunst. Die Ausstellung zeigt Werke lokaler und internationaler Künstler.',
 'https://www.hamburg.de/kultur', true, false, 'hamburg-news'),
 
(news_id_4, 'hamburg-news-4', 'Öffentlicher Nahverkehr wird ausgebaut', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days',
 'Der öffentliche Nahverkehr in Hamburg wird weiter ausgebaut. Neue U-Bahn- und Busverbindungen sollen die Mobilität in der Stadt verbessern und den Autoverkehr reduzieren.',
 'https://www.hamburg.de/nahverkehr', true, false, 'hamburg-news');

INSERT INTO news_authors (news_id, author) VALUES
(news_id_1, 'Hamburg Pressestelle'),
(news_id_2, 'Hamburg Pressestelle'),
(news_id_3, 'Hamburg Pressestelle'),
(news_id_4, 'Hamburg Pressestelle');

-- ============================================
-- NEWS CATEGORIES
-- ============================================
-- Create categories for news
INSERT INTO category (id, type) VALUES
(category_verkehr_id, 'NEWS'),
(category_klima_id, 'NEWS'),
(category_kultur_id, 'NEWS'),
(category_mobilitat_id, 'NEWS')
ON CONFLICT DO NOTHING;

-- Add localized names for categories (German and English)
INSERT INTO category_name (category_id, language, value) VALUES
(category_verkehr_id, 'de', 'Verkehr'),
(category_verkehr_id, 'en', 'Traffic'),
(category_klima_id, 'de', 'Klima'),
(category_klima_id, 'en', 'Climate'),
(category_kultur_id, 'de', 'Kultur'),
(category_kultur_id, 'en', 'Culture'),
(category_mobilitat_id, 'de', 'Mobilität'),
(category_mobilitat_id, 'en', 'Mobility')
ON CONFLICT DO NOTHING;

-- Create source_categories (link categories to the hamburg-news source)
-- Check if source_category table uses id or name as primary key
-- Based on V202511021509 migration, it uses id as primary key
INSERT INTO source_category (id, name, type, api_source, category_id) VALUES
(source_cat_verkehr_id, 'Verkehr', 'NEWS', 'hamburg-news', category_verkehr_id),
(source_cat_klima_id, 'Klima', 'NEWS', 'hamburg-news', category_klima_id),
(source_cat_kultur_id, 'Kultur', 'NEWS', 'hamburg-news', category_kultur_id),
(source_cat_mobilitat_id, 'Mobilität', 'NEWS', 'hamburg-news', category_mobilitat_id)
ON CONFLICT (name, api_source, type) DO UPDATE SET category_id = EXCLUDED.category_id;

-- Link news items to source_categories
-- News 1: Verkehr (Traffic) - about bike paths
INSERT INTO news_source_category (news_id, source_category_id) VALUES
(news_id_1, source_cat_verkehr_id),
(news_id_1, source_cat_mobilitat_id)
ON CONFLICT DO NOTHING;

-- News 2: Klima (Climate)
INSERT INTO news_source_category (news_id, source_category_id) VALUES
(news_id_2, source_cat_klima_id)
ON CONFLICT DO NOTHING;

-- News 3: Kultur (Culture)
INSERT INTO news_source_category (news_id, source_category_id) VALUES
(news_id_3, source_cat_kultur_id)
ON CONFLICT DO NOTHING;

-- News 4: Mobilität (Mobility) - about public transport
INSERT INTO news_source_category (news_id, source_category_id) VALUES
(news_id_4, source_cat_mobilitat_id),
(news_id_4, source_cat_verkehr_id)
ON CONFLICT DO NOTHING;

-- ============================================
-- PARKING AREAS
-- ============================================

INSERT INTO parking_area (id, external_id, name, status, parking_type, display_name,
                          location_address_street, location_address_postal_code, location_address_city,
                          location_coordinates_latitude, location_coordinates_longitude,
                          capacity_total, capacity_remaining, capacity_modified_at, description)
VALUES
(parking_id_1, 'hamburg-parking-1', 'Parkhaus Hauptbahnhof', 'OPEN', 'PARKING_HOUSE', 'Parkhaus Hauptbahnhof',
 'Hachmannplatz 16', '20099', 'Hamburg', 53.5526, 9.9916, 500, 250, NOW(), 'Parkhaus direkt am Hauptbahnhof'),
 
(parking_id_2, 'hamburg-parking-2', 'Parkhaus Elbphilharmonie', 'OPEN', 'PARKING_HOUSE', 'Parkhaus Elbphilharmonie',
 'Am Sandtorkai 1', '20457', 'Hamburg', 53.5414, 9.9842, 300, 180, NOW(), 'Parkhaus bei der Elbphilharmonie'),
 
(parking_id_3, 'hamburg-parking-3', 'Parkplatz Rathausmarkt', 'OPEN', 'PARKING_SPOT', 'Parkplatz Rathausmarkt',
 'Rathausmarkt', '20095', 'Hamburg', 53.5506, 9.9934, 150, 45, NOW(), 'Parkplatz am Rathausmarkt');

INSERT INTO parking_opening_hours (day, parking_area_id, open_from, open_to) VALUES
('MONDAY', parking_id_1, '06:00:00', '23:00:00'),
('TUESDAY', parking_id_1, '06:00:00', '23:00:00'),
('WEDNESDAY', parking_id_1, '06:00:00', '23:00:00'),
('THURSDAY', parking_id_1, '06:00:00', '23:00:00'),
('FRIDAY', parking_id_1, '06:00:00', '23:00:00'),
('SATURDAY', parking_id_1, '06:00:00', '23:00:00'),
('SUNDAY', parking_id_1, '08:00:00', '22:00:00'),
('MONDAY', parking_id_2, '00:00:00', '23:59:59'),
('TUESDAY', parking_id_2, '00:00:00', '23:59:59'),
('WEDNESDAY', parking_id_2, '00:00:00', '23:59:59'),
('THURSDAY', parking_id_2, '00:00:00', '23:59:59'),
('FRIDAY', parking_id_2, '00:00:00', '23:59:59'),
('SATURDAY', parking_id_2, '00:00:00', '23:59:59'),
('SUNDAY', parking_id_2, '00:00:00', '23:59:59'),
('MONDAY', parking_id_3, '07:00:00', '20:00:00'),
('TUESDAY', parking_id_3, '07:00:00', '20:00:00'),
('WEDNESDAY', parking_id_3, '07:00:00', '20:00:00'),
('THURSDAY', parking_id_3, '07:00:00', '20:00:00'),
('FRIDAY', parking_id_3, '07:00:00', '20:00:00'),
('SATURDAY', parking_id_3, '08:00:00', '18:00:00'),
('SUNDAY', parking_id_3, '09:00:00', '18:00:00');

-- ============================================
-- POIs
-- ============================================

INSERT INTO poi (id, external_id, name, address_street, address_postal_code, address_city,
                 coordinates_latitude, coordinates_longitude, date_modified, url, visible)
VALUES
(poi_id_1, 'hamburg-poi-1', 'Rathaus Hamburg', 'Rathausmarkt 1', '20095', 'Hamburg',
 53.5506, 9.9934, NOW(), 'https://www.hamburg.de/rathaus', true),
 
(poi_id_2, 'hamburg-poi-2', 'Elbphilharmonie', 'Platz der Deutschen Einheit 1', '20457', 'Hamburg',
 53.5414, 9.9842, NOW(), 'https://www.elbphilharmonie.de', true),
 
(poi_id_3, 'hamburg-poi-3', 'Speicherstadt', 'Speicherstadt', '20457', 'Hamburg',
 53.5450, 9.9910, NOW(), 'https://www.hamburg.de/speicherstadt', true),
 
(poi_id_4, 'hamburg-poi-4', 'Planten un Blomen', 'Marseiller Straße', '20355', 'Hamburg',
 53.5606, 9.9784, NOW(), 'https://www.hamburg.de/planten-un-blomen', true);

-- ============================================
-- CITIZEN SERVICES
-- ============================================

INSERT INTO citizen_service (id, external_id, title, description, url, visible, favorite)
VALUES
(citizen_id_1, 'hamburg-service-1', 'Anmeldung / Ummeldung',
 'Melden Sie sich in Hamburg an oder um. Sie benötigen einen Termin beim Bürgeramt.',
 'https://www.hamburg.de/anmeldung', true, false),
 
(citizen_id_2, 'hamburg-service-2', 'Führerschein beantragen',
 'Beantragen Sie einen neuen Führerschein oder verlängern Sie Ihren bestehenden Führerschein.',
 'https://www.hamburg.de/fuehrerschein', true, false),
 
(citizen_id_3, 'hamburg-service-3', 'Personalausweis beantragen',
 'Beantragen Sie einen neuen Personalausweis oder verlängern Sie Ihren bestehenden Personalausweis.',
 'https://www.hamburg.de/personalausweis', true, false),
 
(citizen_id_4, 'hamburg-service-4', 'Wohnungsgeberbestätigung',
 'Laden Sie die Wohnungsgeberbestätigung herunter, die Sie für die Anmeldung benötigen.',
 'https://www.hamburg.de/wohnungsgeberbestaetigung', true, false),
 
(citizen_id_5, 'hamburg-service-5', 'Geburtsurkunde beantragen',
 'Beantragen Sie eine Geburtsurkunde für sich oder Ihre Kinder.',
 'https://www.hamburg.de/geburtsurkunde', true, false);

RAISE NOTICE 'Hamburg data inserted successfully!';
RAISE NOTICE 'Events: 4';
RAISE NOTICE 'News: 4';
RAISE NOTICE 'Parking Areas: 3';
RAISE NOTICE 'POIs: 4';
RAISE NOTICE 'Citizen Services: 5';
RAISE NOTICE '';
RAISE NOTICE 'IMPORTANT: News items need to be reindexed in MeiliSearch!';
RAISE NOTICE 'Run: node scripts/reindex-news.js --token YOUR_TOKEN';
RAISE NOTICE 'Or use the CMS admin panel to reindex News entities.';
RAISE NOTICE '';
RAISE NOTICE 'Also ensure you have selected categories and sources in News settings.';

END $$;
