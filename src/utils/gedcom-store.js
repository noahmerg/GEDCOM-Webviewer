// store/gedcomStore.js
import { shallowRef, readonly, computed } from 'vue';

// ---- Helper functions for relationship resolution ----
/**
 * Resolves an array of IDs into an array of the corresponding objects.
 * @param {Array} idArray - An array of entity IDs.
 * @param {Function} getByIdFunction - The store function to retrieve an entity by its ID.
 * @returns {Array} An array of the resolved entity objects.
 */
function resolveIdArray(idArray, getByIdFunction) {
    if (idArray && Array.isArray(idArray)) {
        return idArray.map((id) => getByIdFunction(id)).filter(Boolean);
    }
    return [];
}

/**
 * Resolves an array of source references, embedding the full source object in each reference.
 * @param {Array} sourceRefArray - An array of source reference objects.
 * @param {Function} getSourceByIdFunc - The store function to retrieve a source by its ID.
 * @returns {Array} An array of resolved source references with the `sourceObject` property.
 */
function resolveSourceReferences(sourceRefArray, getSourceByIdFunc) {
    if (sourceRefArray && Array.isArray(sourceRefArray)) {
        return sourceRefArray
            .map((ref) => {
                const sourceObject = getSourceByIdFunc(ref.sourceId);
                if (sourceObject) {
                    return {
                        ...ref,
                        sourceObject: sourceObject
                    };
                }
                return null;
            })
            .filter(Boolean);
    }
    return [];
}

/**
 * Resolves a single lineage entry from its array representation into a structured object.
 * @param {Array} entry - The lineage entry array.
 * @param {Function} getIndividualByIdFunc - The store function to retrieve an individual by ID.
 * @param {Function} getFamilyByIdFunc - The store function to retrieve a family by ID.
 * @returns {object|null} A structured lineage object or null if invalid.
 */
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

/**
 * Resolves a list of lineage entries.
 * @param {Array} lineageListArray - An array of lineage entry arrays.
 * @param {Function} getIndividualByIdFunc - The store function to retrieve an individual by ID.
 * @param {Function} getFamilyByIdFunc - The store function to retrieve a family by ID.
 * @returns {Array} An array of resolved, structured lineage objects.
 */
function resolveLineageList(lineageListArray, getIndividualByIdFunc, getFamilyByIdFunc) {
    if (lineageListArray && Array.isArray(lineageListArray)) {
        return lineageListArray.map((entry) => resolveLineageEntry(entry, getIndividualByIdFunc, getFamilyByIdFunc)).filter(Boolean);
    }
    return [];
}

/**
 * Resolves all references within a single fact object (notes, media, sources, location).
 * @param {object} fact - The fact object to resolve.
 * @param {object} store - The main store instance.
 * @returns {object|null} The resolved fact object with embedded references.
 */
function resolveFactObject(fact, store) {
    if (!fact) return null;
    const resolvedFact = { ...fact };

    if (fact.notes && Array.isArray(fact.notes)) {
        resolvedFact.resolvedNotes = resolveIdArray(fact.notes, store.getNoteById);
    } else {
        resolvedFact.resolvedNotes = [];
    }

    if (fact.media && Array.isArray(fact.media)) {
        resolvedFact.resolvedMedia = resolveIdArray(fact.media, store.getMediaById);
    } else {
        resolvedFact.resolvedMedia = [];
    }

    if (fact.sources && Array.isArray(fact.sources)) {
        resolvedFact.resolvedSources = resolveSourceReferences(fact.sources, store.getSourceById);
    } else {
        resolvedFact.resolvedSources = [];
    }

    if (fact.locationId) {
        resolvedFact.resolvedLocation = store.getLocationById(fact.locationId);
    } else {
        resolvedFact.resolvedLocation = undefined;
    }
    return resolvedFact;
}

// ---- Main store implementation ----
/**
 * Creates the singleton GEDCOM store instance.
 * @returns {object} The created store object.
 */
function createGedcomStore() {
    // A single shallowRef holds the entire data model for performance.
    const gedcomData = shallowRef({
        // Metadata
        gedcomFileName: null,
        hasUnsavedChanges: false,
        author: null,

        // Entity Maps for fast lookups
        submitters: new Map(),
        notes: new Map(),
        repositories: new Map(),
        media: new Map(),
        sources: new Map(),
        locations: new Map(),
        individuals: new Map(),
        families: new Map(),
        occupations: new Map()
    });

    // The public API of the store.
    const store = {};

    // ---- Basic Getters ----
    store.isDataLoaded = computed(() => gedcomData.value.gedcomFileName !== null && gedcomData.value.individuals.size > 0);

    store.fileNameDisplay = computed(() => (gedcomData.value.gedcomFileName ? `Datei: ${gedcomData.value.gedcomFileName}` : 'Keine Datei geladen'));

    store.getMainAuthor = computed(() => gedcomData.value.author);

    // ---- Direct Entity Access by ID ----
    store.getSubmitterById = (id) => gedcomData.value.submitters.get(id);
    store.getNoteById = (id) => gedcomData.value.notes.get(id);
    store.getRepositoryById = (id) => gedcomData.value.repositories.get(id);
    store.getMediaById = (id) => gedcomData.value.media.get(id);
    store.getSourceById = (id) => gedcomData.value.sources.get(id);
    store.getLocationById = (id) => gedcomData.value.locations.get(id);
    store.getIndividualById = (id) => gedcomData.value.individuals.get(id);
    store.getFamilyById = (id) => gedcomData.value.families.get(id);
    store.getOccupationById = (id) => gedcomData.value.occupations.get(id);

    // ---- Array Conversions ----
    // Computed properties that provide all entities of a type as an array.
    store.allSubmittersArray = computed(() => Array.from(gedcomData.value.submitters.values()));
    store.allNotesArray = computed(() => Array.from(gedcomData.value.notes.values()));
    store.allRepositoriesArray = computed(() => Array.from(gedcomData.value.repositories.values()));
    store.allMediaArray = computed(() => Array.from(gedcomData.value.media.values()));
    store.allSourcesArray = computed(() => Array.from(gedcomData.value.sources.values()));
    store.allLocationsArray = computed(() => Array.from(gedcomData.value.locations.values()));
    store.allIndividualsArray = computed(() => Array.from(gedcomData.value.individuals.values()));
    store.allFamiliesArray = computed(() => Array.from(gedcomData.value.families.values()));
    store.allOccupationsArray = computed(() => Array.from(gedcomData.value.occupations.values()));

    // ---- General Relationship Getters ----
    store.getResolvedNotesForEntity = (entityObject) => {
        if (entityObject && entityObject.notes) {
            return resolveIdArray(entityObject.notes, store.getNoteById);
        }
        return [];
    };

    store.getResolvedMediaForEntity = (entityObject) => {
        if (entityObject && entityObject.media) {
            return resolveIdArray(entityObject.media, store.getMediaById);
        }
        return [];
    };

    store.getResolvedPrimaryImageForEntity = (entityObject) => {
        if (entityObject && entityObject.primaryImage) {
            return store.getMediaById(entityObject.primaryImage);
        }
        return undefined;
    };

    store.getResolvedSourcesForEntity = (entityObject) => {
        if (entityObject && entityObject.sources) {
            return resolveSourceReferences(entityObject.sources, store.getSourceById);
        }
        return [];
    };

    // ---- Individual-Specific Getters ----
    store.getMotherOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.mother) {
            return store.getIndividualById(individual.mother);
        }
        return undefined;
    };

    store.getFatherOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.father) {
            return store.getIndividualById(individual.father);
        }
        return undefined;
    };

    store.getParentsFamilyOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.parents) {
            return store.getFamilyById(individual.parents);
        }
        return undefined;
    };

    store.getChildrenOfIndividual = (individualId) => {
        if (!individualId) return [];
        const children = new Set();
        const families = store.getFamiliesAsSpouse(individualId);

        families.forEach((family) => {
            if (family.children && Array.isArray(family.children)) {
                family.children.forEach((childId) => children.add(childId));
            }
        });

        const individual = store.getIndividualById(individualId);
        if (individual && individual.children && Array.isArray(individual.children)) {
            individual.children.forEach((childId) => children.add(childId));
        }

        return Array.from(children)
            .map((id) => store.getIndividualById(id))
            .filter(Boolean);
    };

    store.getSiblingsOfIndividual = (individualId) => {
        if (!individualId) return [];

        const individual = store.getIndividualById(individualId);
        if (!individual) return [];

        // Find the parents' family of the individual
        const parentsFamily = store.getParentsFamilyOfIndividual(individualId);
        if (!parentsFamily || !parentsFamily.children || !Array.isArray(parentsFamily.children)) {
            // No parents' family found or family has no children list
            return [];
        }

        // Get all children of this parents' family and filter out the individual themselves
        const siblingIds = parentsFamily.children.filter((childId) => childId !== individualId);

        // Convert the sibling IDs to full individual objects
        return siblingIds.map((id) => store.getIndividualById(id)).filter(Boolean); // filter(Boolean) removes null/undefined if an ID cannot be resolved
    };

    store.getFamiliesAsSpouse = (individualId) => {
        if (!individualId) return [];
        return store.allFamiliesArray.value.filter((family) => family.husband === individualId || family.wife === individualId);
    };

    store.getBirthLocationOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.birthLocation) {
            return store.getLocationById(individual.birthLocation);
        }
        return undefined;
    };

    store.getBaptismLocationOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.baptismLocation) {
            return store.getLocationById(individual.baptismLocation);
        }
        return undefined;
    };

    store.getDeathLocationOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.deathLocation) {
            return store.getLocationById(individual.deathLocation);
        }
        return undefined;
    };

    store.getBurialLocationOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.burialLocation) {
            return store.getLocationById(individual.burialLocation);
        }
        return undefined;
    };

    store.getOccupationsOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.occupations) {
            return individual.occupations.map((occupationId) => store.getOccupationById(occupationId)).filter(Boolean);
        }
        return [];
    };

    store.getNotesForIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        return store.getResolvedNotesForEntity(individual);
    };

    store.getMediaForIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        return store.getResolvedMediaForEntity(individual);
    };

    store.getPrimaryImageOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        return store.getResolvedPrimaryImageForEntity(individual);
    };

    store.getSourcesForIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        return store.getResolvedSourcesForEntity(individual);
    };

    store.getAncestorsListOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.ancestorsList) {
            return resolveLineageList(individual.ancestorsList, store.getIndividualById, store.getFamilyById);
        }
        return [];
    };

    store.getDescendantsListOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.descendantsList) {
            return resolveLineageList(individual.descendantsList, store.getIndividualById, store.getFamilyById);
        }
        return [];
    };

    store.getMaleLineOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.maleLine) {
            return resolveLineageList(individual.maleLine, store.getIndividualById, store.getFamilyById);
        }
        return [];
    };

    store.getNameLineOfIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.nameLine) {
            return resolveLineageList(individual.nameLine, store.getIndividualById, store.getFamilyById);
        }
        return [];
    };

    store.getAssociationsForIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);

        if (individual && individual.associations && Array.isArray(individual.associations)) {
            return individual.associations
                .map((assoc) => {
                    const targetIndividual = store.getIndividualById(assoc.target);
                    return {
                        id: assoc.id,
                        sourceIndividualId: assoc.source,
                        relation: assoc.relation,
                        targetId: assoc.target,
                        targetObject: targetIndividual
                    };
                })
                .filter((assoc) => assoc.targetObject);
        }
        return [];
    };

    store.getFactsForIndividual = (individualId) => {
        const individual = store.getIndividualById(individualId);
        if (individual && individual.facts && Array.isArray(individual.facts)) {
            return individual.facts.map((fact) => resolveFactObject(fact, store));
        }
        return [];
    };

    // ---- Family-Specific Getters ----
    store.getHusbandOfFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        if (family && family.husband) {
            return store.getIndividualById(family.husband);
        }
        return undefined;
    };

    store.getWifeOfFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        if (family && family.wife) {
            return store.getIndividualById(family.wife);
        }
        return undefined;
    };

    store.getChildrenOfFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        if (family && family.children) {
            return family.children.map((childId) => store.getIndividualById(childId)).filter(Boolean);
        }
        return [];
    };

    store.getMarriageLocationOfFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        if (family && family.marriageLocation) {
            return store.getLocationById(family.marriageLocation);
        }
        return undefined;
    };

    store.getDivorceLocationOfFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        if (family && family.divorceLocation) {
            return store.getLocationById(family.divorceLocation);
        }
        return undefined;
    };

    store.getNotesForFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        return store.getResolvedNotesForEntity(family);
    };

    store.getMediaForFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        return store.getResolvedMediaForEntity(family);
    };

    store.getPrimaryImageOfFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        return store.getResolvedPrimaryImageForEntity(family);
    };

    store.getSourcesForFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        return store.getResolvedSourcesForEntity(family);
    };

    store.getFactsForFamily = (familyId) => {
        const family = store.getFamilyById(familyId);
        if (family && family.facts && Array.isArray(family.facts)) {
            return family.facts.map((fact) => resolveFactObject(fact, store));
        }
        return [];
    };

    // ---- Media-Specific Getters ----
    store.getNotesForMedia = (mediaId) => {
        const media = store.getMediaById(mediaId);
        return store.getResolvedNotesForEntity(media);
    };

    store.getMediaForMedia = (mediaId) => {
        const media = store.getMediaById(mediaId);
        return store.getResolvedMediaForEntity(media);
    };

    store.getSourcesForMedia = (mediaId) => {
        const media = store.getMediaById(mediaId);
        return store.getResolvedSourcesForEntity(media);
    };

    // ---- Location-Specific Getters ----
    store.getNotesForLocation = (locationId) => {
        const location = store.getLocationById(locationId);
        return store.getResolvedNotesForEntity(location);
    };

    store.getMediaForLocation = (locationId) => {
        const location = store.getLocationById(locationId);
        return store.getResolvedMediaForEntity(location);
    };

    store.getPrimaryImageOfLocation = (locationId) => {
        const location = store.getLocationById(locationId);
        return store.getResolvedPrimaryImageForEntity(location);
    };

    store.getSourcesForLocation = (locationId) => {
        const location = store.getLocationById(locationId);
        return store.getResolvedSourcesForEntity(location);
    };

    // ---- Occupation-Specific Getters ----
    store.getNotesForOccupation = (occupationId) => {
        const occupation = store.getOccupationById(occupationId);
        return store.getResolvedNotesForEntity(occupation);
    };

    store.getMediaForOccupation = (occupationId) => {
        const occupation = store.getOccupationById(occupationId);
        return store.getResolvedMediaForEntity(occupation);
    };

    store.getSourcesForOccupation = (occupationId) => {
        const occupation = store.getOccupationById(occupationId);
        return store.getResolvedSourcesForEntity(occupation);
    };

    // ---- Repository-Specific Getters ----
    store.getNotesForRepository = (repositoryId) => {
        const repository = store.getRepositoryById(repositoryId);
        return store.getResolvedNotesForEntity(repository);
    };

    store.getMediaForRepository = (repositoryId) => {
        const repository = store.getRepositoryById(repositoryId);
        return store.getResolvedMediaForEntity(repository);
    };

    store.getPrimaryImageOfRepository = (repositoryId) => {
        const repository = store.getRepositoryById(repositoryId);
        return store.getResolvedPrimaryImageForEntity(repository);
    };

    store.getSourcesForRepository = (repositoryId) => {
        const repository = store.getRepositoryById(repositoryId);
        return store.getResolvedSourcesForEntity(repository);
    };

    // ---- Source-Specific Getters ----
    store.getNotesForSource = (sourceId) => {
        const source = store.getSourceById(sourceId);
        return store.getResolvedNotesForEntity(source);
    };

    store.getMediaForSource = (sourceId) => {
        const source = store.getSourceById(sourceId);
        return store.getResolvedMediaForEntity(source);
    };

    store.getSourcesForSource = (sourceId) => {
        const source = store.getSourceById(sourceId);
        return store.getResolvedSourcesForEntity(source);
    };

    store.getPrimaryImageOfSource = (sourceId) => {
        const source = store.getSourceById(sourceId);
        return store.getResolvedPrimaryImageForEntity(source);
    };

    store.getRepositoryOfSource = (sourceId) => {
        const source = store.getSourceById(sourceId);
        if (source && source.repository) {
            return store.getRepositoryById(source.repository);
        }
        return undefined;
    };

    // ---- Note-Specific Getters ----
    store.getNotesForNote = (noteId) => {
        const note = store.getNoteById(noteId);
        return store.getResolvedNotesForEntity(note);
    };

    store.getMediaForNote = (noteId) => {
        const note = store.getNoteById(noteId);
        return store.getResolvedMediaForEntity(note);
    };

    store.getSourcesForNote = (noteId) => {
        const note = store.getNoteById(noteId);
        return store.getResolvedSourcesForEntity(note);
    };

    // ---- Actions ----
    /**
     * Resets the store to its initial, empty state.
     */
    store.resetStore = () => {
        gedcomData.value = {
            gedcomFileName: null,
            hasUnsavedChanges: false,
            author: null,
            submitters: new Map(),
            notes: new Map(),
            repositories: new Map(),
            media: new Map(),
            sources: new Map(),
            locations: new Map(),
            individuals: new Map(),
            families: new Map(),
            occupations: new Map()
        };
    };

    /**
     * Loads data from a JSON object into the store.
     * @param {object} jsonData - The parsed JSON data from the GEDCOM file.
     */
    store.loadGedcomJson = (jsonData) => {
        // Prepare a new state object
        const newData = {
            gedcomFileName: jsonData.fileName || null,
            hasUnsavedChanges: jsonData.hasUnsavedChanges || false,
            author: jsonData.author || null,
            submitters: new Map(),
            notes: new Map(),
            repositories: new Map(),
            media: new Map(),
            sources: new Map(),
            locations: new Map(),
            individuals: new Map(),
            families: new Map(),
            occupations: new Map()
        };

        // Process all lists and populate the maps
        const processList = (list, map) => {
            if (list && Array.isArray(list)) {
                list.forEach((item) => {
                    if (item && item.id) {
                        map.set(item.id, item);
                    } else {
                        console.warn('Item ohne ID in einer Liste gefunden:', item, 'in Liste:', list.slice(0, 5));
                    }
                });
            }
        };

        processList(jsonData.submitters, newData.submitters);
        processList(jsonData.notes, newData.notes);
        processList(jsonData.repositories, newData.repositories);
        processList(jsonData.media, newData.media);
        processList(jsonData.sources, newData.sources);
        processList(jsonData.locations, newData.locations);
        processList(jsonData.individuals, newData.individuals);
        processList(jsonData.families, newData.families);
        processList(jsonData.occupations, newData.occupations);

        gedcomData.value = newData;
    };

    // Expose the state as a readonly computed property.
    store.$state = readonly(computed(() => gedcomData.value));

    return store;
}

// Create a singleton instance of the store.
const gedcomStore = createGedcomStore();

// Export a composable function to use the store.
export const useGedcomStore = () => gedcomStore;
