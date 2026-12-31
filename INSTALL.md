# Install ESROID / ESROID installieren

Latest source: v0.8.6-oss.1, device name **ESROID 0.8.6 OSS1** (local build required; not yet compiled or device-tested). Previous downloadable beta: v0.8.4-oss.2, device name **ESROID 0.8.4 OSS2**. Read devices.json and your exact model's README. Only Edge 540 and Edge 1050 have compiled candidates of the previous beta. This is an experimental public beta, not a validated stable release. Download the matching ZIP from [the beta release](https://github.com/bergerrjf/ESROID/releases/tag/v0.8.4-oss.2).

## English

### A. Install from a matching PRG
1. Confirm the exact model. Use only its PRG: filenames are identical, binaries different. Download and extract the matching device ZIP from the beta release. The other model's PRG is incompatible. Verify SHA-256 against the matching checksum file. Never copy a ZIP itself. If no matching binary is available, stop or build locally (CONTRIBUTING.md).
2. End and save any existing recording. Connect the Edge with a USB data cable.
3. Windows: File Explorer → This PC → your Edge → internal storage (if shown) → Garmin → Apps. On macOS these Edge models use MTP and may not appear in Finder; use a compatible MTP file-transfer application from a trusted source or a Windows computer. Close other Garmin/MTP applications. Linux: use an MTP-capable file manager if available. If absent, try a different data cable or USB port; do not erase or format the device.
4. Back up any existing same-named PRG and note its data-screen setup before replacing it. Copy only ESROIDOSS.prg to GARMIN/APPS. Other apps and older private builds have separate filenames/identities; do not delete files you do not recognize. Avoid configuring both builds in the same profile.
5. Wait for the transfer, eject if offered, unplug and restart. End users with a prebuilt PRG do not need SDK, developer key or Connect IQ Store.

### B. Enable a full-screen field
6. On the Edge choose Menu → Activity Profiles → your actual ride profile → Data Screens.
7. Add New → Data Screen → Connect IQ → ESROID 0.8.4 OSS2 (0.8.6 OSS1 if built locally); or edit an existing screen to use one field. On the 1050, if editing an existing data screen, select the gear icon first. Select the field and the ESROID entry in the Connect IQ category. Confirm layout and field selection using Garmin checkmarks. On the button-operated 540, use up/down and select rather than tapping. Menus vary by firmware.
8. Save the data screen, then exit. If asked **Exit without saving?**, decline (X/No), return to editing and confirm the green checkmark. Reopen the profile to verify that the field is saved. Repeat for other profiles as desired. Keep another normal Garmin page accessible.
9. Pair your power meter through Sensors → Add Sensor → Power if necessary. Check it is connected; pair HR separately if wanted.

### C. Configure YOUR power target
10. Find the data field's native settings (when configuring the CIQ field, or the activity/device Connect IQ settings menu; wording can vary with firmware). ESROID settings Home displays version, profile, program, style and correction state. On Edge 540 select/menu to edit; on Edge 1050 tap "Tap to edit". If the settings entry is unavailable, check exact field and firmware; do not invent a shortcut.
11. Fresh installations default to **Steps** (100, 110, …, 400 W; 31 targets, one advance per LAP, stays at 400 W). Existing program selections are retained. For constant pacing choose **Program → Manual**. Open **Target W**. Editor says "Target (auto-save)". Default Manual target for fresh install: 300 W. Use the six menu rows +5 W, −5 W, +25 W, −25 W, +1 W, −1 W. Each selection immediately updates and saves. Range 50–1000 W.
12. Example only: 300 → 220 W: select −25 W three times (275, 250, 225), then −5 W once (220). Use your own chosen number, not this example if unsuitable. Return using Back; no Apply step. Verify target on gauge. LAP in Manual resets lap but retains target.
13. Display style toggles Modern / Classic Courier. Correction must remain OFF for ordinary meter users. No adjustment of Gain, Offset or q is needed. Reset calibration restores unity gain, zero offset, zero q, OFF for active profile. If device cannot identify profile, correction defaults to OFF. Correction changes made during a started recording take effect on a new recording, not mid-ride.
14. Optional: select Steps or another built-in Program in place of Manual. Each LAP event advances one target. Disable Garmin Auto Lap in this activity profile if you want to advance only deliberately. Modern NEXT previews next step. A nonrepeating plan stays on its final target; Wechsel loops. In 0.8.6, edit Wechsel High W and Wechsel Low W separately; changes auto-save (defaults 295/160 W). Both displays show lap AVP; Modern also shows lap NP, which resets on LAP and starts after 30 consecutive valid samples. Adjusting Target W in program mode temporarily overrides current lap only. Selecting a program/restarting a recording resets sequence. No automatic time-based switch and no ERG control.

### D. Verify / recover
15. Before riding, check right profile, Correction OFF and intended target. Start recording in a safe stationary position; no data is shown as dashes and a hollow centered needle, whereas an actual received zero is zero. With connected sensors and movement, power and needle should respond; HR and lap timer should update. Compare with Garmin native power (allow for smoothing).
16. In Manual, press LAP during a recording: target stays constant, lap time resets. Program check: Steps begins at 100 W, previews 110 W; LAP moves target to 110 W. At the final step it stays at 400 W. These are UI checks, not training prescriptions; revert to preferred settings.
17. If missing, verify model, filename, correct directory, reboot and screen selection. If IQ/error or unusable, switch to another data screen; remove new field from profile and, if needed, delete only ESROIDOSS.prg via USB. Restore backed-up version if applicable. Never wipe other data or settings.
18. Bug report: exact model, firmware, app version, steps, expected and actual behavior, host/simulator/real-device evidence. Screenshots without personal data welcome. No private FIT files, serial numbers, SDK packages, signing keys or credentials.

## Deutsch

Aktuell ist der Quellcode v0.8.6-oss.1 (lokaler Build erforderlich; Compiler- und Gerätetest stehen aus). Die verlinkten ZIPs sind weiterhin die vorherige Beta v0.8.4-oss.2.

1. Genaues Garmin-Modell prüfen. Ausschließlich dessen PRG verwenden (Edge 540 ≠ 1050). Passendes ZIP unter [Beta Downloads](https://github.com/bergerrjf/ESROID/releases/tag/v0.8.4-oss.2) herunterladen, am Computer entpacken und Prüfsumme abgleichen. Ist kein passender Build verfügbar, nicht installieren.
2. Aktivität speichern und beenden. Garmin mit USB-Datenkabel verbinden. Unter Windows im Explorer „Dieser PC → Edge → interner Speicher (falls angezeigt) → Garmin → Apps“. Mac: beide Modelle verwenden MTP; Finder allein reicht häufig nicht; kompatibles MTP-Programm aus vertrauenswürdiger Quelle oder Windows verwenden. Unter Linux einen MTP-fähigen Dateimanager verwenden. Kein SDK für eine fertige PRG nötig.
3. Vorhandene gleichnamige Datei sichern. Nur ESROIDOSS.prg nach GARMIN/APPS kopieren, Transfer abwarten, ggf. auswerfen, trennen und Garmin neu starten. Keine anderen Dateien löschen.
4. Menü → Aktivitätsprofile → gewünschtes Profil → Datenseiten → Hinzufügen → Datenseite → Connect IQ → ESROID 0.8.4 OSS2 (0.8.6 OSS1 if built locally). Eine Vollbildseite mit **einem Datenfeld** verwenden. Bei vorhandener Seite Layout/Datenfelder bearbeiten, beim 1050 ggf. Zahnrad wählen. Beim 540 über Tasten auswählen.
5. Mit Häkchen bestätigen und die Datenseite speichern. Bei „Exit without saving?“ NICHT mit Ja/Häkchen bestätigen, sondern X/Nein, zurück zur Bearbeitung und dort speichern. Nochmals prüfen, ob ESROID in der Datenseite erscheint. Für weitere Profile wiederholen. Normale Garmin-Seite als Reserve behalten.
6. Sensoren prüfen: Leistungsmesser verbinden, bei Bedarf Herzfrequenzsensor separat.
7. Native ESROID-Datenfeldeinstellungen suchen (beim Einrichten des Felds oder Connect-IQ-Einstellungen im Aktivitäts-/Gerätemenü, abhängig von Firmware). ESROID-Startseite mit Version und Profil: am 540 Menü/Auswahl, am 1050 „Tap to edit“. Wenn der Menüpunkt fehlt, genaue Anzeige oder Foto ohne persönliche Daten prüfen; nicht raten.
8. Bei Neuinstallation ist **Steps** voreingestellt: 100 → 110 → 120 → … → 400 W (31 Stufen), pro LAP eine Stufe; bei 400 W bleibt das Ziel stehen. Gespeicherte Programmauswahl bleibt erhalten. Für konstantes Ziel **Program → Manual** → **Target W**. +5/−5, +25/−25, +1/−1 W auswählen; jede Auswahl speichert direkt. Erlaubt: 50–1000 W. Ausgangswert in Manual bei Neuinstallation: 300 W. Beispiel von 300 auf 220 W: dreimal −25 W und einmal −5 W. Eigene Zielwatt wählen. Zurück, kein Apply. LAP ändert in Manual die Zielwatt nicht.
9. Display style: Modern oder Classic Courier. **Correction OFF** belassen; Gain, Offset und q nicht anfassen. Reset calibration stellt im aktiven Profil Gain 1,000 / Offset 0 W / q 0 / OFF her. Korrekturänderungen während aktiver Aufzeichnung erst bei neuer Aufzeichnung wirksam.
10. Optional ein LAP-Programm wählen. Schwelle: 200 → 300 → 160 → 300 → 160 → 200 W; Modern zeigt NEXT. Jede Garmin-Runde schaltet weiter. Auto Lap im Profil deaktivieren, falls ausschließlich per LAP-Taste geschaltet werden soll. Wechsel wiederholt sich; ab 0.8.6 sind High/Low getrennt einstellbar und werden automatisch gespeichert (295/160 W voreingestellt). Beide Displays zeigen Runden-AVP; Modern zusätzlich Runden-NP. NP startet nach LAP erst nach 30 aufeinanderfolgenden gültigen Messwerten. andere Programme bleiben beim letzten Schritt. Zielwertänderung im Programm gilt nur für die aktuelle Runde. Keine Zeitautomatik, kein ERG.
11. Vor Fahrt prüfen: richtiges Profil und Ziel, Correction OFF. Aufzeichnung starten und sicher im Stand testen: ohne Daten Striche und leerer Rahmen, tatsächliche Nullleistung als 0. Mit Sensoren Nadel, Leistung, Puls und Rundenzeit prüfen. Bei IQ-Fehlern normale Garmin-Seite verwenden. Falls nötig Datenseite entfernen und nur ESROIDOSS.prg löschen; Sicherung zurückspielen.
12. Rückmeldung: Modell, Firmware, ESROID-Version, Schritte und tatsächliches Verhalten; unterscheiden, ob Vorschau, Simulator oder reales Gerät. Keine personenbezogenen FIT-Dateien, Schlüssel, SDK-Dateien oder Passwörter teilen.

## Official references
- [Garmin: building and side-loading PRGs](https://developer.garmin.com/connect-iq/connect-iq-basics/your-first-app/)
- [Garmin: enabling Connect IQ data fields on Edge](https://support.garmin.com/de-CH/?faq=gTIEqA7g6h9md50pQsDpl6)
- [Garmin: Edge and macOS MTP connection](https://support.garmin.com/en-US/?faq=Cu7Aa5tExP4beYisOekd7A)
- [Garmin Connect IQ SDK](https://developer.garmin.com/connect-iq/sdk/)

The exact ESROID settings entry and touch interaction must be checked on the actual device; the 1050 candidate has not yet been ride-tested.
