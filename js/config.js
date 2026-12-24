/* Supabase ulanishi. Bu ikkala qiymat ochiq (brauzer uchun mo'ljallangan) — ma'lumotlarni
   bazadagi RLS qoidalari himoya qiladi. service_role kalitini BU YERGA HECH QACHON yozmang. */
window.LAKO_CONFIG = {
  SUPABASE_URL: "https://atnscmjrznnnctdzytiy.supabase.co",        // https://xxxxxxxx.supabase.co
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0bnNjbWpyem5ubmN0ZHp5dGl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQwMDkxNTQsImV4cCI6MjEwOTU4NTE1NH0.HFD4Dgn3oASkpZJKnG1Gu4nJ3Yqs3nx6UQJIBmaGT3w",   // Project Settings -> API -> anon public
  LOGIN_DOMAIN: "lako.uz", // "aziz" deb yozilsa -> aziz@lako.uz bilan kiradi
  // Mehmon (login qilmagan mijoz) ko'radigan bog'lanish tugmalari
  PHONE: "+998787070170", PHONE_TEXT: "+998 78 707 01 70",
  INSTAGRAM: "lako_uz",
  TELEGRAM: "lakouz", // «LAKO RESEPTION»; bo'sh bo'lsa Telegram tugmasi chiqmaydi
};
