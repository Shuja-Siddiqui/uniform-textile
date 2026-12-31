-- Lock admin-only tables. Catalog reads stay public.
-- Writes go through the server secret key, which bypasses RLS.

DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'productcard',
        'category_data',
        'subcategory',
        'order_data',
        'order_items',
        'logindashbord',
        'customized_reference_image_table',
        'custom_military_ribbon',
        'custom_user_form',
        'conversations',
        'chat_messages'
    ]
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_anon_all', tbl);
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_public_read', tbl);
    END LOOP;
END $$;

CREATE POLICY productcard_public_read
ON public.productcard FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY category_data_public_read
ON public.category_data FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY subcategory_public_read
ON public.subcategory FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS product_images_anon_update ON storage.objects;
DROP POLICY IF EXISTS product_images_anon_delete ON storage.objects;

NOTIFY pgrst, 'reload schema';
