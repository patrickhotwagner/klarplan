# KlarPlan – Einrichtung Schritt für Schritt

## 1. Supabase-Projekt erstellen
1. Auf https://supabase.com ein kostenloses Konto erstellen.
2. Ein neues Projekt anlegen und wenn möglich eine Region in Europa auswählen.
3. Projektpasswort sicher aufbewahren.

## 2. Datenbank vorbereiten
1. Im Supabase-Dashboard links **SQL Editor** → **New query** öffnen.
2. Den gesamten Inhalt von `supabase-setup.sql` einfügen.
3. **Run** drücken. Es werden vier Tabellen angelegt und mit Row Level Security (RLS) geschützt.

## 3. Website mit Supabase verbinden
1. Supabase: **Project Settings** → **API Keys** (oder **Data API**).
2. **Project URL** und den **publishable key** (oder älteren `anon` public key) kopieren.
3. `config.js` in einem Texteditor öffnen und die beiden Platzhalter ersetzen.
4. Niemals `service_role`, `secret` oder das Datenbankpasswort in `config.js` eintragen.

## 4. Website über GitHub Pages veröffentlichen
1. Auf https://github.com ein Konto erstellen/anmelden.
2. Neues Repository `klarplan` erstellen. Bei GitHub Free muss das Repository öffentlich sein, damit GitHub Pages kostenlos genutzt werden kann.
3. Diese Dateien hochladen: `index.html`, `style.css`, `app.js`, `config.js`.
4. Repository **Settings** → **Pages** → **Deploy from a branch** auswählen.
5. Branch `main` und Ordner `/(root)` wählen, dann **Save**.
6. Die Adresse lautet danach ungefähr `https://DEIN-GITHUB-NAME.github.io/klarplan/`.

## 5. Supabase Login-Adresse konfigurieren
1. Supabase **Authentication** → **URL Configuration** öffnen.
2. Die GitHub-Pages-Adresse als **Site URL** eintragen.
3. Dieselbe Adresse bei **Redirect URLs** hinzufügen und speichern.
4. E-Mail-Login aktiviert lassen.

## 6. Erstes Benutzerkonto erstellen
1. Website öffnen.
2. E-Mail und ein starkes Passwort eingeben und **Konto erstellen** wählen.
3. Falls E-Mail-Bestätigung verlangt wird, den Link im Postfach anklicken.
4. Danach anmelden.
5. Sobald dein Konto funktioniert, kannst du in Supabase Authentication die öffentliche Registrierung deaktivieren. Dann kann niemand sonst ein Konto anlegen.

## 7. Mac und Android
Auf beiden Geräten dieselbe Website-Adresse im Browser öffnen und mit denselben Zugangsdaten anmelden. Aufgaben, Rezepte und Reflexionen werden über Supabase synchronisiert. Eine App-Installation ist nicht erforderlich.

## Wichtige Hinweise
- GitHub Pages stellt die Website öffentlich bereit; der Quellcode ist sichtbar. Deine Datenbankeinträge sind durch Login und RLS-Regeln geschützt.
- GitHub Pages Free erfordert ein öffentliches Repository. Keine geheimen Schlüssel oder Passwörter in den Code schreiben.
- Supabase Free hat Nutzungs- und Inaktivitätsgrenzen; Projekte können bei längerer Inaktivität pausiert werden. Konditionen können sich ändern.
- Diese erste Version enthält Aufgaben mit P1–P3, Minuten und Kategorien, Tagesziele, geplante und gebraute Biere mit Rezepttexten und 1–10-Bewertung, Tagesabschluss mit Excel-Export, Fortschritt und Ideen. Wiederholungsregeln und eine ausführlichere Wochenplanung sind für eine nächste Ausbaustufe vorgesehen.
