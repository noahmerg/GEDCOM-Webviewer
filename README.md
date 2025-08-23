# GEDCOM Webviewer

Willkommen zum GEDCOM Webviewer, einem Medienprojekt, das von Philipp Le und Noah Mergarten entwickelt wurde. Dieses Projekt dient als visuelle Ergänzung zum GEDCOM Editor von Christian Bettinger. Es hat das Ziel, die Daten aus dem Editor in einer ansprechenden und benutzerfreundlichen Weboberfläche darzustellen. Der Webviewer liest dabei eine JSON-Datei ein, die aus den ursprünglichen GEDCOM-Dateien über den Editor exportiert werden.

---

### Hintergrund und Zielsetzung

Das Hauptziel dieses Projekts war es, eine intuitive und visuell ansprechende Möglichkeit zu schaffen, genealogische Daten zu erkunden. Anstatt die Rohdaten direkt zu präsentieren, transformiert der Webviewer diese in eine strukturierte, leicht verständliche Darstellung. Ein zentraler Aspekt der Entwicklung war es, das Projekt mit so wenigen Abhängigkeiten wie möglich umzusetzen, um es "schlank" und wartungsfreundlich zu halten. Aus diesem Grund haben wir uns für das `Sakai Vue` Template als Grundlage entschieden.

---

### Technische Architektur & Code-Konstruktion

Trotz der kleinen Teamgröße haben wir großen Wert auf eine saubere und durchdachte Code-Architektur gelegt.

#### Verwendete Technologien

* **Framework:** Vue.js
* **UI-Framework:** PrimeVue (basierend auf dem `Sakai Vue` Template)
* **Styling:** Tailwind CSS

#### Die Struktur der Detailseiten

Ein Kernprinzip unseres Projekts ist die Trennung von Datenverarbeitung und Darstellung. Dies spiegelt sich in der Struktur der Detailseiten (z. B. für Personen, Familien, Orte) wider, die im Verzeichnis `src/views/pages/detail/` zu finden sind.

Jede Detailseite besteht aus zwei Hauptkomponenten:

* **`xyzDetail.vue`:** Diese Komponente ist für die Datenlogik zuständig. Sie lädt den rohen Datensatz (z. B. ein `Individual`-Objekt) und reichert ihn mit zusätzlichen, für die Darstellung nützlichen Informationen an. Zum Beispiel nimmt sie den `male`-Boolean-Wert aus dem originalen JSON und erweitert das Objekt um ein `genderSymbol`, das das entsprechende Unicode-Symbol (`♂` oder `♀`) für eine visuelle Anzeige bereitstellt. 
* **`xyzDisplay.vue`:** Diese Komponente ist rein für die Präsentation zuständig. Sie erhält das vorverarbeitete Objekt und rendert die Daten, ohne selbst Logik zur Transformation oder Anreicherung zu enthalten.

#### Wiederverwendbare Komponenten und Datenverwaltung

Um eine konsistente Darstellung zu gewährleisten, haben wir viele wiederverwendbare Komponenten erstellt.

* **`src/components/`:** Hier finden sich eigenständig entwickelte, wiederverwendbare Komponenten, die speziell für die einzigartigen Anforderungen dieses Projekts zugeschnitten sind. Dazu gehören beispielsweise Karten zur Zusammenfassung von Personen oder Verwandten.
* **`src/views/pages/tabs/`:** Da viele Datensätze (Personen, Familien, Orte usw.) ähnliche Informationen wie Fakten, Medien, Notizen und Quellen enthalten können, haben wir diese in eigenen Tab-Komponenten gekapselt. Dies ermöglicht eine einfache Wiederverwendung und sorgt für eine einheitliche Benutzererfahrung.
* **`src/utils/gedcom-store.js`:** Dieses zentrale Skript agiert als Daten-Store für die gesamte Anwendung. Es bietet eine einfache Möglichkeit für jede Komponente, auf die verschiedenen Datensätze zuzugreifen, ohne die gesamte Datenstruktur selbst verwalten zu müssen.

---

### Unsere Ziele

Die wichtigsten Ziele, die wir bei der Entwicklung verfolgten, waren:
* **Benutzerfreundlichkeit:** Eine klare, intuitive und visuell ansprechende Darstellung komplexer genealogischer Daten.
* **Strukturierte Codebasis:** Aufbau einer robusten und leicht verständlichen Code-Architektur, die auch für zukünftige Erweiterungen gut geeignet ist.
* **Minimale Abhängigkeiten:** Reduzierung externer Bibliotheken auf ein Minimum, um das Projekt schlank und performant zu halten.
