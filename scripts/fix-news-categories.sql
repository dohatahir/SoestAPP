-- Fix news categories to match user's selected category
-- This links all hamburg-news items to the category the user has selected: c9f6e56a-3175-438b-a936-70abfd2358f6

DO $$
DECLARE
    user_category_id UUID := 'c9f6e56a-3175-438b-a936-70abfd2358f6';
    sc_id UUID;
BEGIN
    -- Find or create a source_category for the user's category with hamburg-news source
    -- First, try to find existing source_category
    SELECT sc.id INTO sc_id
    FROM source_category sc
    WHERE sc.category_id = user_category_id
      AND sc.api_source = 'hamburg-news'
      AND sc.type = 'NEWS'
    LIMIT 1;
    
    -- If not found, create one
    IF sc_id IS NULL THEN
        sc_id := gen_random_uuid();
        INSERT INTO source_category (id, name, type, api_source, category_id)
        SELECT sc_id, COALESCE(cn.value, 'AAA'), 'NEWS', 'hamburg-news', user_category_id
        FROM category_name cn
        WHERE cn.category_id = user_category_id
          AND cn.language = 'de'
        LIMIT 1
        ON CONFLICT (name, api_source, type) DO UPDATE SET category_id = user_category_id
        RETURNING id INTO sc_id;
        
        -- If still null (no category_name found), use 'AAA' as fallback
        IF sc_id IS NULL THEN
            INSERT INTO source_category (id, name, type, api_source, category_id)
            VALUES (gen_random_uuid(), 'AAA', 'NEWS', 'hamburg-news', user_category_id)
            ON CONFLICT (name, api_source, type) DO UPDATE SET category_id = user_category_id
            RETURNING id INTO sc_id;
        END IF;
    END IF;
    
    -- Link all hamburg-news items to this source_category
    INSERT INTO news_source_category (news_id, source_category_id)
    SELECT n.id, sc_id
    FROM news n
    WHERE n.source = 'hamburg-news'
      AND NOT EXISTS (
          SELECT 1 FROM news_source_category nsc 
          WHERE nsc.news_id = n.id 
          AND nsc.source_category_id = sc_id
      );
    
    RAISE NOTICE 'Linked all hamburg-news items to category %', user_category_id;
    RAISE NOTICE 'Source category ID: %', sc_id;
    RAISE NOTICE 'IMPORTANT: Now run: node scripts/reindex-news.js --token YOUR_TOKEN';
END $$;
