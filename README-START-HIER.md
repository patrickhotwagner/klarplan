# KlarPlan – Einrichtung

1. **Supabase:** SQL Editor öffnen, den gesamten Inhalt von `supabase-setup.sql` hineinkopieren und mit **Run** ausführen.
2. **API-Daten:** In Supabase unter Project Settings → API die Project URL und den öffentlichen anon/publishable Key kopieren.
3. **config.js:** Die beiden Platzhalter durch diese Werte ersetzen. Nie den `service_role`-/Secret-Key verwenden.
4. **GitHub:** Alle Dateien aus diesem ZIP ins Hauptverzeichnis deines Repositories `patrickhotwagner/klarplan` hochladen und committen. Unter Settings → Pages `main` und `/(root)` auswählen.
5. **Öffnen:** https://patrickhotwagner.github.io/klarplan/
6. **Konto:** E-Mail und Passwort eintragen, auf „Konto erstellen“ klicken. Falls eine E-Mail-Bestätigung verlangt wird, diese bestätigen und danach anmelden.

Die Datenbanktabellen tragen das Präfix `kp_`; bestehende Tabellen bleiben unberührt. Row Level Security beschränkt private Datensätze auf den angemeldeten Benutzer. Der GitHub-Code ist öffentlich; private Daten sind durch Supabase Auth und RLS geschützt. Dies ist eine erste Version und wurde noch nicht live mit deinem Supabase-Projekt getestet. Anonymous Sign-ins müssen für E-Mail/Passwort nicht aktiviert sein.
