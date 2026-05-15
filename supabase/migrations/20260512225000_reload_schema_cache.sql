-- Force PostgREST to reload its schema cache so it recognizes the products and site_settings tables
NOTIFY pgrst, 'reload schema';
