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
        allRepositoriesArray: (state) => Array.from(state.repositories.values()),
        allMediaArray: (state) => Array.from(state.media.values()),
        allSourcesArray: (state) => Array.from(state.sources.values()),
        allLocationsArray: (state) => Array.from(state.locations.values()),
        allIndividualsArray: (state) => Array.from(state.individuals.values()),
        allFamiliesArray: (state) => Array.from(state.families.values()),
        allOccupationsArray: (state) => Array.from(state.occupations.values()),

        /**
         * Ruft die aufgelösten Note-Objekte für eine gegebene Entitäts-ID ab.
         * Die Entität muss ein 'notes'-Array mit Note-IDs haben.
         * @param {object} state - Der Pinia-State.
         * @returns {function(string, object): Array<object>}
         *          Eine Funktion, die (entityId, entityObject) akzeptiert.
         */
        getResolvedNotesForEntity(state) {
            return (entityObject) => { // Nimmt direkt das Objekt entgegen
                if (entityObject && entityObject.notes) {
                    return resolveIdArray(entityObject.notes, this.getNoteById);
                }
                return [];
            };
        },

        /**
         * Ruft die aufgelösten Media-Objekte für eine gegebene Entitäts-ID ab.
         * Die Entität muss ein 'media'-Array mit Media-IDs haben.
         */
        getResolvedMediaForEntity(state) {
            return (entityObject) => {
                if (entityObject && entityObject.media) {
                    return resolveIdArray(entityObject.media, this.getMediaById);
                }
                return [];
            };
        },

        /**
         * Ruft das aufgelöste PrimaryImage-Media-Objekt für eine gegebene Entitäts-ID ab.
         * Die Entität muss ein 'primaryImage'-Feld mit einer Media-ID haben.
         */
        getResolvedPrimaryImageForEntity(state) {
            return (entityObject) => {
                if (entityObject && entityObject.primaryImage) { // primaryImage ist eine ID
                    return this.getMediaById(entityObject.primaryImage);
                }
                return undefined;
            };
        },

        /**
         * Ruft die aufgelösten SourceReference-Objekte für eine gegebene Entitäts-ID ab.
         * Die Entität muss ein 'sources'-Array mit SourceReference-ähnlichen Objekten haben,
         * die eine 'sourceId' enthalten.
         */
        getResolvedSourcesForEntity(state) {
            return (entityObject) => {
                if (entityObject && entityObject.sources) {
                    return resolveSourceReferences(entityObject.sources, this.getSourceById);
                }
                return [];
            };
        },

        // --- Individual-Getter ---
        getMotherOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.mother) {
                    return this.getIndividualById(individual.mother);
                }
                return undefined;
            };
        },
        getFatherOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.father) {
                    return this.getIndividualById(individual.father);
                }
                return undefined;
            };
        },
        getParentsFamilyOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.parents) {
                    return this.getFamilyById(individual.parents);
                }
                return undefined;
            };
        },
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
        getFamiliesAsSpouse(state) {
            return (individualId) => {
                if (!individualId) return [];
                return this.allFamiliesArray.filter(family =>
                    (family.husband === individualId || family.wife === individualId)
                );
            };
        },
        getBirthLocationOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.birthLocation) {
                    return this.getLocationById(individual.birthLocation);
                }
                return undefined;
            };
        },
        getBaptismLocationOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.baptismLocation) {
                    return this.getLocationById(individual.baptismLocation);
                }
                return undefined;
            };
        },
        getDeathLocationOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.deathLocation) {
                    return this.getLocationById(individual.deathLocation);
                }
                return undefined;
            };
        },
        getBurialLocationOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.burialLocation) {
                    return this.getLocationById(individual.burialLocation);
                }
                return undefined;
            };
        },
        getOccupationsOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.occupations) {
                    return individual.occupations.map(occupationId => this.getOccupationById(occupationId));
                }
                return undefined;
            }
        },
        getNotesForIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                return this.getResolvedNotesForEntity(individual);
            };
        },
        getMediaForIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                return this.getResolvedMediaForEntity(individual);
            };
        },
        getPrimaryImageOfIndividual(state) { // Spezifischer Name
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                return this.getResolvedPrimaryImageForEntity(individual);
            };
        },
        getSourcesForIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                return this.getResolvedSourcesForEntity(individual);
            }
        },
        getAncestorsListOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.ancestorsList) {
                    // Option A: Die Liste mit aufgelösten Objekten zurückgeben
                    return resolveLineageList(individual.ancestorsList, this.getIndividualById, this.getFamilyById);
                    // Option B: Nur die Liste der Arrays (mit IDs) zurückgeben,
                    // die Komponente kümmert sich ums Auflösen bei Bedarf. Oft ist A besser.
                    // return individual.ancestorsList;
                }
                return [];
            };
        },

        getDescendantsListOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.descendantsList) {
                    return resolveLineageList(individual.descendantsList, this.getIndividualById, this.getFamilyById);
                }
                return [];
            };
        },

        getMaleLineOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.maleLine) {
                    return resolveLineageList(individual.maleLine, this.getIndividualById, this.getFamilyById);
                }
                return [];
            };
        },

        getNameLineOfIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.nameLine) {
                    return resolveLineageList(individual.nameLine, this.getIndividualById, this.getFamilyById);
                }
                return [];
            };
        },
        getAssociationsForIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);

                if (individual && individual.associations && Array.isArray(individual.associations)) {
                    return individual.associations.map(assoc => {
                        const targetIndividual = this.getIndividualById(assoc.target);
                        return {
                            id: assoc.id,
                            sourceIndividualId: assoc.source,
                            relation: assoc.relation,
                            targetId: assoc.target,
                            targetObject: targetIndividual,
                        };
                    }).filter(assoc => assoc.targetObject);
                }
                return [];
            };
        },
        getFactsForIndividual(state) {
            return (individualId) => {
                const individual = this.getIndividualById(individualId);
                if (individual && individual.facts && Array.isArray(individual.facts)) {
                    return individual.facts.map(fact => resolveFactObject(fact, this));
                }
                return [];
            };
        },

        // --- Family-Getter ---
        getHusbandOfFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                if (family && family.husband) {
                    return this.getIndividualById(family.husband);
                }
                return undefined;
            }
        },
        getWifeOfFamily(state){
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                if (family && family.wife) {
                    return this.getIndividualById(family.wife);
                }
                return undefined;
            }
        },
        getChildrenOfFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                if (family && family.children) {
                    return family.children.map(childId => this.getIndividualById(childId));
                }
                return undefined;
            }
        },
        getMarriageLocationOfFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                if (family && family.marriageLocation) {
                    return this.getLocationById(family.marriageLocation);
                }
                return undefined;
            }
        },
        getDivorceLocationOfFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                if (family && family.divorceLocation) {
                    return this.getLocationById(family.divorceLocation);
                }
                return undefined;
            }
        },
        getNotesForFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                return this.getResolvedNotesForEntity(family);
            };
        },
        getMediaForFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                return this.getResolvedMediaForEntity(family);
            };
        },
        getPrimaryImageOfFamily(state) { // Falls Familien auch Primärbilder haben
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                return this.getResolvedPrimaryImageForEntity(family);
            };
        },
        getSourcesForFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                return this.getResolvedSourcesForEntity(family);
            }
        },
        getFactsForFamily(state) {
            return (familyId) => {
                const family = this.getFamilyById(familyId);
                if (family && family.facts && Array.isArray(family.facts)) {
                    return family.facts.map(fact => resolveFactObject(fact, this));
                }
                return [];
            };
        },

        // --- Media-Getter
        getNotesForMedia(state) {
            return (mediaId) => {
                const media = this.getMediaById(mediaId);
                return this.getResolvedNotesForEntity(media);
            };
        },
        getSourcesForMedia(state) { // Falls Medien selbst Quellen haben können
            return (mediaId) => {
                const media = this.getMediaById(mediaId);
                return this.getResolvedSourcesForEntity(media);
            };
        },

        // --- Location-Getter
        getNotesForLocation(state) {
            return (locationId) => {
                const location = this.getLocationById(locationId);
                return this.getResolvedNotesForEntity(location);
            };
        },
        getMediaForLocation(state) { // Bilder des Ortes
            return (locationId) => {
                const location = this.getLocationById(locationId);
                return this.getResolvedMediaForEntity(location);
            };
        },
        getPrimaryImageOfLocation(state) { // Hauptbild des Ortes
            return (locationId) => {
                const location = this.getLocationById(locationId);
                return this.getResolvedPrimaryImageForEntity(location);
            };
        },
        getSourcesForLocation(state) { // Quellen, die Informationen über den Ort belegen
            return (locationId) => {
                const location = this.getLocationById(locationId);
                return this.getResolvedSourcesForEntity(location);
            };
        },

        // --- Occupation-Getter

        getNotesForOccupation(state) {
            return (occupationId) => {
                const occupation = this.getOccupationById(occupationId);
                return this.getResolvedNotesForEntity(occupation);
            };
        },
        getSourcesForOccupation(state) {
            return (occupationId) => {
                const occupation = this.getOccupationById(occupationId);
                return this.getResolvedSourcesForEntity(occupation);
            };
        },

        // --- Repository-Getter

        getNotesForRepository(state) {
            return (repositoryId) => {
                const repository = this.getRepositoryById(repositoryId);
                return this.getResolvedNotesForEntity(repository);
            };
        },
        getMediaForRepository(state) { // Bilder des Archivs
            return (repositoryId) => {
                const repository = this.getRepositoryById(repositoryId);
                return this.getResolvedMediaForEntity(repository);
            };
        },
        getPrimaryImageOfRepository(state) {
            return (repositoryId) => {
                const repository = this.getRepositoryById(repositoryId);
                return this.getResolvedPrimaryImageForEntity(repository);
            };
        },
        getSourcesForRepository(state) { // Quellen, die das Archiv beschreiben oder belegen
            return (repositoryId) => {
                const repository = this.getRepositoryById(repositoryId);
                return this.getResolvedSourcesForEntity(repository);
            };
        },

        // --- Quellen-Getter

        getNotesForSource(state) {
            return (sourceId) => {
                const source = this.getSourceById(sourceId);
                return this.getResolvedNotesForEntity(source);
            };
        },
        getMediaForSource(state) {
            return (sourceId) => {
                const source = this.getSourceById(sourceId);
                return this.getResolvedMediaForEntity(source);
            };
        },
        getPrimaryImageOfSource(state) {
            return (sourceId) => {
                const source = this.getSourceById(sourceId);
                return this.getResolvedPrimaryImageForEntity(source);
            };
        },
        getRepositoryOfSource(state) {
            return (sourceId) => {
                const source = this.getSourceById(sourceId);
                if (source && source.repository) {
                    return this.getRepositoryById(source.repository);
                }
                return undefined;
            }
        }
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
    }
});

function resolveIdArray(idArray, getByIdFunction) {
    if (idArray && Array.isArray(idArray)) {
        return idArray.map(id => getByIdFunction(id)).filter(Boolean);
    }
    return [];
}

function resolveSourceReferences(sourceRefArray, getSourceByIdFunc) {
    if (sourceRefArray && Array.isArray(sourceRefArray)) {
        return sourceRefArray.map(ref => {
            const sourceObject = getSourceByIdFunc(ref.sourceId);
            if (sourceObject) {
                return {
                    ...ref,
                    sourceObject: sourceObject
                };
            }
            return null;
        }).filter(Boolean);
    }
    return [];
}
function resolveLineageEntry(entry, getIndividualByIdFunc, getFamilyByIdFunc) {
    if (!entry || !Array.isArray(entry) || entry.length < 5) return null;
    return {
        kekuleOrNumber: entry[0],
        individual: getIndividualByIdFunc(entry[1]),
        familyContext: getFamilyByIdFunc(entry[2]),
        relatedIndividual: getIndividualByIdFunc(entry[3]),
        generation: entry[4]
    };
}

function resolveLineageList(lineageListArray, getIndividualByIdFunc, getFamilyByIdFunc) {
    if (lineageListArray && Array.isArray(lineageListArray)) {
        return lineageListArray.map(entry =>
            resolveLineageEntry(entry, getIndividualByIdFunc, getFamilyByIdFunc)
        ).filter(Boolean);
    }
    return [];
}
function resolveFactObject(fact, storeInstance) {
    if (!fact) return null;
    const resolvedFact = { ...fact };

    if (fact.notes && Array.isArray(fact.notes)) {
        resolvedFact.resolvedNotes = resolveIdArray(fact.notes, storeInstance.getNoteById);
    } else {
        resolvedFact.resolvedNotes = [];
    }

    if (fact.media && Array.isArray(fact.media)) {
        resolvedFact.resolvedMedia = resolveIdArray(fact.media, storeInstance.getMediaById);
    } else {
        resolvedFact.resolvedMedia = [];
    }

    if (fact.sources && Array.isArray(fact.sources)) {
        resolvedFact.resolvedSources = resolveSourceReferences(fact.sources, storeInstance.getSourceById);
    } else {
        resolvedFact.resolvedSources = [];
    }

    if (fact.locationId) {
        resolvedFact.resolvedLocation = storeInstance.getLocationById(fact.locationId);
    } else {
        resolvedFact.resolvedLocation = undefined;
    }
    return resolvedFact;
}
