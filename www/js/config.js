/* ==========================================================================
   CollegeConnect — Free Public Backend Configuration (Supabase)
   --------------------------------------------------------------------------
   1. Create a FREE project at https://supabase.com (no credit card needed).
   2. Open Settings → API and paste your Project URL & "anon public" key below.
      (NEVER paste your "service_role" secret key in frontend code!)
   3. Run supabase/schema.sql once in the Supabase SQL Editor.
   4. Enable Google under Authentication → Providers → Google for 1-click login.

   Leave the placeholders as-is to run in Local Preview Mode (browser-only).
   ========================================================================== */

window.CC_CONFIG = {
  supabaseUrl: 'YOUR_SUPABASE_URL',
  supabaseAnonKey: 'YOUR_SUPABASE_ANON_KEY',
  appName: 'CollegeConnect',
  redirectUrl: window.location.origin + window.location.pathname
};
