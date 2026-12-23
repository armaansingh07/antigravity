/* ==========================================================================
   CollegeConnect — Public Supabase Configuration
   --------------------------------------------------------------------------
   • supabaseUrl and supabaseAnonKey are Supabase's PUBLIC frontend keys.
   • Security is enforced strictly on Supabase via Row Level Security (RLS)
     in supabase/schema.sql and supabase/schema_v2.sql.
   • NEVER place your "service_role" secret key or Google Client Secret here.
   ========================================================================== */

window.CC_CONFIG = {
  supabaseUrl: 'https://ujkbwzvixixqqspisjem.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVqa2J3enZpeGl4cXFzcGlzamVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwNDIzMjYsImV4cCI6MjExMzYxODMyNn0.3Dsmz7UbkH6LHOZxrtz8QHHdAau0lbjzoKbTfxI7ua0',
  appName: 'CollegeConnect',
  redirectUrl: window.location.origin + window.location.pathname
};
