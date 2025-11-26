# Hamburg Market Standard 2025 — Technische Spezifikation (DE) + العربية (AR)

Dieses Dokument ist die offizielle technische Referenz "Hamburg Market Standard 2025" für Angebotsberechnung bei Umzügen. Es enthält die vollständigen Preislisten, Algorithmen, Schlüsselwörter für Parser und Regeln zur automatischen Angebotserstellung. Unter jedem deutschen Abschnitt steht die arabische Übersetzung zur direkten Verwendung.

---

## 1. Basis-Preise & Personalkosten (Grundlagen)

DE:
 - Mindestbuchung: 3 Stunden (Pauschal für jeden Auftrag).
 - Einzelner Möbelpacker: 35,00 € – 45,00 € / Stunde.
 - Möbelmonteur: 50,00 € – 60,00 € / Stunde.
 - LKW (3.5t - 7.5t) inkl. Fahrer: 60,00 € – 100,00 € / Stunde.

Empfohlene Team-Paketpreise (für das Berechnungs-Model):
 - Team S (2 Mann + LKW): 110,00 € – 120,00 € / Stunde
 - Team M (3 Mann + LKW): 150,00 € – 160,00 € / Stunde
 - Team L (4 Mann + LKW): 190,00 € – 210,00 € / Stunde

AR:
 - الحد الأدنى للحجز: 3 ساعات لكل عملية.
 - عامل نقل: 35.00€ – 45.00€/ساعة.
 - فني تركيب: 50.00€ – 60.00€/ساعة.
 - شاحنة مع سائق: 60.00€ – 100.00€/ساعة.
 - حزم فرق مقترحة: Team S, Team M, Team L (قيم مذكورة أعلاه).

---

## 2. Algorithmus zur Zeitschätzung / منطق تقدير الوقت

DE:
 - Wohnung < 40 m²: 3–4 Stunden, Team 2
 - Wohnung 40–70 m²: 5–6 Stunden, Team 2–3
 - Wohnung 80–100 m²: 7–9 Stunden, Team 3–4
 - Wohnung > 100 m²: 10+ Stunden (oder 2 Tage), Team 4+

Fahrzeit-Formel: Fahrzeit = (Distanz * 2) / 80 (h)

AR:
 - أقل من 40 م² → 3–4 ساعات، فريق 2
 - 40–70 م² → 5–6 ساعات، فريق 2–3
 - 80–100 م² → 7–9 ساعات، فريق 3–4
 - أكثر من 100 م² → 10+ ساعات أو عمليتين
 - صيغة وقت القيادة: (المسافة*2)/80 ساعة

---

## 3. Long Distance Logic / منطق المسافات الطويلة

DE:
 - Kilometerpauschale: 1,30 € – 1,50 € / km (je Fahrt) für äußere Zonen > 50km
 - Immer Hin- und Rückfahrt berücksichtigen (Distanz × 2)
 - Reisekostenpauschale: 100 € – 200 € bei >4 Stunden Fahrt

AR:
 - تكلفة الكيلومتر (خارج هامبورغ): 1.30€ – 1.50€ لكل كم
 - حساب ذهاب + إياب
 - بدل سفر: 100€ – 200€ للمسافات الطويلة (>4 ساعات سفر)

---

## 4. Zuschläge & Extras / الإضافات

DE:
 - Etagenzuschlag ohne Aufzug: 15 € – 20 € / Etage
 - Laufweg-Zuschlag: 50 € – 100 € wenn LKW nicht direkt parkt (>20m)
 - Halteverbotszone: 120 € – 150 € (Pauschale)
 - Schwerlast (Klavier/Tresor): 250 € (zzgl. Etagenaufschlag)

AR:
 - رسم للطوابق بدون مصعد: 15€ – 20€ لكل طابق
 - رسم مسافة حمل طويل: 50€ – 100€ إذا كان الشحن بعيداً عن الشاحنة (>20 متر)
 - منطقة حظر الوقوف: 120€ – 150€
 - قطع ثقيلة: 250€ زائد رسوم الطوابق

---

## 5. Verpackungsmaterial & Service / مواد الخدمة

DE:
 - Umzugskarton (kaufen): 3,50 € / Stück (oder mieten 1,50 €)
 - Einpackservice: 40 € / Stunde / Mann (oder 6–8 € / Karton)
 - Luftpolsterfolie / Stretchfolie: 15 € pauschal für große Möbel

AR:
 - كرتون نقل: 3.50€ شراء / 1.50€ إيجار
 - خدمة تغليف: 40€/ساعة/عامل أو 6–8€/كرتون
 - لفّ/فيلم حماية: 15€ للقطعة الكبيرة

---

## 6. Master-Formel (Core Calculation) / الصيغة الأساسية

DE - Kernformel:
 Total = LaborCost + VehicleCost + DistanceCost + FloorSurcharges + PackingCost + SpecialItems + Margin

Wobei:
 - LaborCost = Stunden × Stundensatz × AnzahlMitarbeiter
 - VehicleCost = Fahrzeugstunden × Fahrzeugstundensatz (oder Pauschale)
 - DistanceCost = (Distanz × 2) × kmRate
 - FloorSurcharges = (Etage Herkunft + Etage Ziel) × floorFee × AnzahlMitarbeiter (oder fixer Aufzugspreis)
 - PackingCost = Summe(AnzahlKartons × Preis pro Karton + Packstunden × Packrate)
 - SpecialItems = Pauschalen für Klavier/Tresor/ExtraSchwer
 - Margin = Gesamtkosten × 10–20% (Sicherheits- und Gewinnmarge)

AR - الصيغة:
 Total = كلفة العمال + كلفة المركبة + كلفة المسافة + رسوم الطوابق + كلفة التغليف + قطع خاصة + هامش

---

## 7. Beispiel-Szenario / Beispiel-Validierung

DE:
 - Inputs: 80 m², 2. OG (kein Aufzug), Distanz 150 km, Standard-Umzug
 - Arbeitszeit ≈ 7 h, Fahrzeit ≈ 3.75 h → Gesamtstunden ≈ 10.75 h × Team M (3 Personen) × 150 €/h → ~ 1.612,50 €
 - Distanzkosten (300 km × 1 €/km) = 300 €
 - Etagen: 2 × 20 € × 3 (Team) ≈ 120 €
 - Erwarteter Preis: 1.900 € – 2.200 € (Brutto)

AR:
 - مثال مرجعي: المتطلبات أعلاه يجب أن تعطي سعر نهائي لا يقل عن 1200€ — إذا ظهر سعر 400€ فهذا خطأ.

---

## 8. Keyword-Maps & Parser Regeln / قواعد المطابقة

DE:
 - Aktions-Erkennung: abbauen, montage, einpacken, entsorgen, ...
 - Möbel-Keywords (Auszug): sofa, ecksofa, bett, schrank, kühlschrank, waschmaschine, tisch, tv, karton, ...
 - Attribute: groß / klein / schwer / glas / aufzug / treppe / eg / 1. og / dg / keller

AR:
 - كلمات تفعيل الخدمات: فك (abbauen)، تركيب (montage)، تغليف (einpacken)، رمي (entsorgen)
 - كلمات قطع الأثاث: sofa، ecksofa، bett، schrank، kühlschrank، waschmaschine، tisch، tv، karton، ...

---

## 9. Hinweise für "System Instruction" / für die KI

DE:
 Die KI muss folgende Regeln strikt anwenden:
 1. Niemals ein Angebot ausschließlich basierend auf Distanz berechnen.
 2. Für Fernumzüge (>50 km) immer Hin- und Rückfahrt sowie Travel-Fee berechnen.
 3. Wenn Eingabe fehlende Werte hat (z.B. m² nicht angegeben), verwende konservative Schätzungen und markiere das Angebot "geschätzt".
 4. Verwende Mindest-Buchungszeit (min 3 Stunden).

AR:
 تعليمات النظام للذكاء: لا تعتمد فقط على المسافة. احسب ساعات العمل، الأجرة لكل فريق، المسافة ذهاباً وإياباً، رسوم الطوابق، مواد التغليف وحدد هامش الربح.

---

## 10. Anhang: Master Price List (Kurzreferenz)

DE / AR Kurz-Tabelle (Auszug):
 - Sofa (M): Transport 40€ | Verpacken 25€ | Entsorgung 50€
 - Ecksofa (L): Transport 80€ | Demontage 30€ | Montage 40€ | Verpacken 40€
 - Bett (L): Transport 50€ | Demontage 40€ | Montage 50€
 - Küche (per m): Transport 50€ | Demontage 80€ | Montage 120€

---

Dieses Dokument ist bewusst präzise und in technischer Sprache gehalten — du kannst es komplett als "System Instruction" an ein LLM geben, damit es strikt nach diesen Regeln kalkuliert. Wenn du möchtest, exportiere ich das Ganze zusätzlich als JSON (strukturierte Daten) und füge es in `src/data/market_standard_2025.json` damit die App es direkt nutzen kann.
