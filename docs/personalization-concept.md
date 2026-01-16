# Datenmodell: Personalisierungs-Tags
Im CMS können Personalisierungs-Tags (z. B. barrierefrei, mittleres-alter, fahrrad) definiert werden. Diese Tags dienen als zentrale Grundlage für die Zielgruppenpersonalisierung von Inhalten.

| Attribut      | Typ    | Beschreibung                                    |
| ------------- | ------ | ----------------------------------------------- |
| `id`          | UUID   | Eindeutiger Identifier                          |
| `name`        | String | Klarname des Tags (z. B. `Barrierefrei`)        |
| `key`         | String | Maschinell nutzbarer Key (z. B. `barrierefrei`) |
| `description` | String | Optionale Beschreibung für Redakteur\:innen     |


# Tag-Zuordnung: Inhalte & Kategorien

Inhalte können mit einem oder mehreren Tags versehen werden: POI, Events, News, POI-Kategorien, Event-Katgeorien

# Personas
* Personas werden ebenfalls im CMS gepflegt
* Jedem Persona-Eintrag können ein oder mehrere Tags zugeordnet werden

# App-Logik
* Beim Abruf personalisierter Inhalte ruft die App den Persona-Satz des Nutzers anhand seiner Profildaten vom Backend ab.
* Inhalte werden aus Meilisearch per Filter tag IN [„xyz“] abgerufen.

# Datenschutz / Nutzertransparenz
* Nutzer sehen in ihrem Profil, welche Personas (implizit oder explizit) ihnen zugeordnet wurden.
* Nutzer können optionale Personas aktiv auswählen oder abwählen (z. B. „Ich möchte Angebote für Senior:innen sehen“).
* Persona-Zuordnung erfolgt rein lokal/auf dem Server, keine Weitergabe an Dritte

