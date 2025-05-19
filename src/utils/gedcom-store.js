// store/gedcomStore.js
import { defineStore } from 'pinia';

export const useGedcomStore = defineStore('gedcom', {
    state: () => ({
        // Metadaten zur geladenen Datei direkt im State
        gedcomFileName: null,
        hasUnsavedChanges: false,
        author: null, // Wird das volle Author-Objekt aus der JSON sein

        // Hauptdaten-Container als Maps für schnellen ID-Zugriff
        submitters: new Map(), // key: id, value: submitterObject
        notes: new Map(),
        repositories: new Map(),
        media: new Map(),
        sources: new Map(),
        locations: new Map(),
        individuals: new Map(),
        families: new Map(),
        occupations: new Map(),
    }),

    getters: {
        // --- Basis-Getter für "Ist geladen?" ---
        isDataLoaded: (state) => state.gedcomFileName !== null && state.individuals.size > 0,

        // --- Direkte State-Getter (oft für UI-Anzeige) ---
        fileNameDisplay: (state) => state.gedcomFileName ? `Datei: ${state.gedcomFileName}` : 'Keine Datei geladen',

        // Getter für den Haupt-Autor/Submitter (basierend auf dem 'author'-Feld deiner JSON)
        getMainAuthor: (state) => state.author,


        // --- Entitäts-Getter (ById) ---
        getSubmitterById: (state) => (id) => state.submitters.get(id),
        getNoteById: (state) => (id) => state.notes.get(id),
        getRepositoryById: (state) => (id) => state.repositories.get(id),
        getMediaById: (state) => (id) => state.media.get(id),
        getSourceById: (state) => (id) => state.sources.get(id),
        getLocationById: (state) => (id) => state.locations.get(id),
        getIndividualById: (state) => (id) => state.individuals.get(id),
        getFamilyById: (state) => (id) => state.families.get(id),
        getOccupationById: (state) => (id) => state.occupations.get(id),

        // --- Konvertierte Listen (für v-for etc.) ---
        allSubmittersArray: (state) => Array.from(state.submitters.values()),
        allNotesArray: (state) => Array.from(state.notes.values()),
        // ... (Rest der all...Array Getter bleiben gleich) ...
        allIndividualsArray: (state) => Array.from(state.individuals.values()),
        allFamiliesArray: (state) => Array.from(state.families.values()),
        allOccupationsArray: (state) => Array.from(state.occupations.values()),

        // --- Beziehungs-Getter für Individuen (bleiben im Prinzip gleich) ---
        getMotherOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.mother) {
                    return this.getIndividualById(individual.mother);
                }
                return undefined;
            };
        },
        // ... (getFatherOfIndividual, getParentsFamilyOfIndividual, etc. bleiben gleich) ...
        getChildrenOfIndividual(state) {
            return (individualId) => {
                if (!individualId) return [];
                const children = new Set();
                const families = this.getFamiliesAsSpouse(individualId);

                families.forEach(family => {
                    if (family.children && Array.isArray(family.children)) {
                        family.children.forEach(childId => children.add(childId));
                    }
                });
                const individual = this.getIndividualById(individualId);
                if(individual && individual.children && Array.isArray(individual.children)){
                    individual.children.forEach(childId => children.add(childId));
                }
                return Array.from(children).map(id => this.getIndividualById(id)).filter(Boolean);
            };
        },
        getFamiliesAsSpouse(state) { // Dieser Getter war vorher schon da und ist nützlich
            return (individualId) => {
                if (!individualId) return [];
                return this.allFamiliesArray.filter(family =>
                    (family.husband === individualId || family.wife === individualId)
                );
            };
        },

        // --- Familien-Beziehungs-Getter (bleiben gleich) ---
        // ...

        // --- Medien-Getter (bleiben gleich) ---
        // ...

        // --- Quellen-Getter (bleiben gleich, Annahme: SourceReference-Objekte sind in individual.sources etc.) ---
        // ...

        // --- Location-Getter (bleiben gleich) ---
        // ...
    },

    actions: {
        resetStore() {
            this.gedcomFileName = null;
            this.hasUnsavedChanges = false;
            this.author = null; // Zurücksetzen
            this.submitters.clear();
            this.notes.clear();
            this.repositories.clear();
            this.media.clear();
            this.sources.clear();
            this.locations.clear();
            this.individuals.clear();
            this.families.clear();
            this.occupations.clear();
        },

        loadGedcomJson(jsonData) {
            this.resetStore();

            this.gedcomFileName = jsonData.fileName || null;
            this.hasUnsavedChanges = jsonData.hasUnsavedChanges || false;
            this.author = jsonData.author || null; // Das 'author'-Objekt direkt aus der JSON

            const processList = (list, map) => {
                map.clear();
                if (list && Array.isArray(list)) {
                    list.forEach(item => {
                        if (item && item.id) {
                            map.set(item.id, item);
                        } else {
                            console.warn("Item ohne ID in einer Liste gefunden:", item, "in Liste:", list.slice(0,5)); // Zeige die ersten 5 Elemente der Liste für Kontext
                        }
                    });
                }
            };

            processList(jsonData.submitters, this.submitters);
            processList(jsonData.notes, this.notes);
            processList(jsonData.repositories, this.repositories);
            processList(jsonData.media, this.media);
            processList(jsonData.sources, this.sources);
            processList(jsonData.locations, this.locations);
            processList(jsonData.individuals, this.individuals);
            processList(jsonData.families, this.families);
            processList(jsonData.occupations, this.occupations);
        },
        // ... (andere Actions wie calculateAncestors bleiben als Idee) ...
    }
});
