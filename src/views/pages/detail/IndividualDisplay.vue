<script setup>
import { defineProps, computed, onMounted } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import router from '@/router/index.js';

const props = defineProps({
    person: {
        type: Object,
        default: () => ({})
    }
});

const personData = computed(() => props.person);

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

function navigateToEntity(entityId, entityType) {
    if (entityId) {
        if (entityType === 'individual') {
            router.push({ name: 'IndividualDetail', params: { id: entityId } });
        } else if (entityType === 'location') {
            router.push({ name: 'LocationDetail', params: { id: entityId } });
        } else if (entityType === 'media') {
            router.push({ name: 'MediaDetail', params: { id: entityId } });
        } else if (entityType === 'source') {
            router.push({ name: 'SourceDetail', params: { id: entityId } });
        } else if (entityType === 'note') {
            router.push({ name: 'NoteDetail', params: { id: entityId } });
        } else if (entityType === 'occupation') {
            router.push({ name: 'OccupationDetail', params: { id: entityId } });
        } else if (entityType === 'family') {
            router.push({ name: 'FamilyDetail', params: { id: entityId } });
        }
    }
}

function hasValue(value) {
    return value !== null && value !== undefined && value !== '' && value !== '-';
}

onMounted(async () => {
    console.log('[IndividualDisplay] personData:');
    console.log(personData);
});
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Person Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <Image v-if="personData.displayPrimaryImageUrl" :src="personData.displayPrimaryImageUrl" alt="Primäres Bild des Invidiums" imageClass="preview-image max-w-full mx-auto rounded-lg" preview />
                    <!-- Name and Alternative Names -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">
                            {{ personData.surname }}
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ personData.givenName }}
                        </div>
                        <div v-if="personData.alternativeNames" class="font-normal text-gray-700 dark:text-gray-400 leading-8">
                            {{ personData.alternativeNames }}
                        </div>
                    </div>

                    <div class="flex flex-col mt-4">
                        <div class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-gray-700 dark:text-gray-300">Geschlecht</p>
                            <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100" v-tooltip="personData.genderText">
                                {{ personData.genderSymbol }}
                            </p>
                        </div>

                        <Divider class="compact-divider" />

                        <div class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-gray-700 dark:text-gray-300">Geburtstag</p>
                            <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">{{ personData.displayBirthDate }}</p>
                        </div>

                        <Divider class="compact-divider" />

                        <div class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-gray-700 dark:text-gray-300">Geburtsort</p>
                            <a v-if="personData.birthLocation" @click="navigateToEntity(personData.birthLocation, 'location')" class="m-0 text-base text-right font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                {{ personData.displayBirthLocation }}
                            </a>
                            <p v-else class="m-0 text-base text-right font-medium text-gray-900 dark:text-gray-100">{{ personData.displayBirthLocation }}</p>
                        </div>

                        <Divider class="compact-divider" />

                        <div class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-gray-700 dark:text-gray-300">Todestag</p>
                            <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">{{ personData.displayDeathDate }}</p>
                        </div>

                        <Divider class="compact-divider" />

                        <div class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-right text-gray-700 dark:text-gray-300">Todesort</p>
                            <a v-if="personData.deathLocation" @click="navigateToEntity(personData.deathLocation, 'location')" class="m-0 text-base font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                {{ personData.displayDeathLocation }}
                            </a>
                            <p v-else class="m-0 text-base text-right font-medium text-gray-900 dark:text-gray-100">{{ personData.displayDeathLocation }}</p>
                        </div>

                        <Divider v-if="hasValue(personData.deathCause)" class="compact-divider" />
                        <div v-if="hasValue(personData.deathCause)" class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-gray-700 dark:text-gray-300">Todesursache</p>
                            <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">{{ personData.deathCause }}</p>
                        </div>

                        <Divider v-if="hasValue(personData.displayOccupation)" class="compact-divider" />
                        <div v-if="hasValue(personData.displayOccupation)" class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-gray-700 dark:text-gray-300">Beruf</p>
                            <p class="m-0 text-base text-right font-medium text-gray-900 dark:text-gray-100">{{ personData.displayOccupation }}</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column-->
            <div class="flex-1">
                <Tabs value="0" :scrollable="true">
                    <TabList>
                        <Tab value="0">Familie & Beziehungen</Tab>
                        <Tab value="1">Fakten</Tab>
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Notizen</Tab>
                    </TabList>

                    <!-- Familie & Beziehungen -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <TabPanel value="0">
                            <div class="flex flex-wrap -mx-2">
                                <!--MUTTER-->
                                <div class="w-full mb-4 md:w-1/2 px-2">
                                    <h3 class="mb-0">Mutter</h3>
                                    <div v-if="personData.motherObject">
                                        <div class="p-4 border rounded-lg">
                                            <a @click="navigateToEntity(personData.motherObject.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer font-medium">
                                                {{ personData.motherObject.givenName }} {{ personData.motherObject.surname }}
                                            </a>
                                            <p v-if="personData.motherObject.displayBirthDate !== '-' || personData.motherObject.displayBirthLocation !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                *
                                                <span v-if="personData.motherObject.displayBirthDate !== '-'">{{ personData.motherObject.displayBirthDate }}</span>
                                                <span v-if="personData.motherObject.displayBirthLocation && personData.motherObject.displayBirthLocation !== '-'">
                                                    in
                                                    <a
                                                        v-if="personData.motherObject.birthLocation"
                                                        @click="navigateToEntity(personData.motherObject.birthLocation, 'location')"
                                                        class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                                                    >
                                                        {{ personData.motherObject.displayBirthLocation }}
                                                    </a>
                                                    <span v-else>{{ personData.motherObject.displayBirthLocation }}</span>
                                                </span>
                                            </p>
                                            <p v-if="personData.motherObject.displayDeathDate !== '-' || personData.motherObject.displayDeathLocation !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                †
                                                <span v-if="personData.motherObject.displayDeathDate !== '-'">{{ personData.motherObject.displayDeathDate }}</span>
                                                <span v-if="personData.motherObject.displayDeathLocation && personData.motherObject.displayDeathLocation !== '-'">
                                                    in
                                                    <a
                                                        v-if="personData.motherObject.deathLocation"
                                                        @click="navigateToEntity(personData.motherObject.deathLocation, 'location')"
                                                        class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                                                    >
                                                        {{ personData.motherObject.displayDeathLocation }}
                                                    </a>
                                                    <span v-else>{{ personData.motherObject.displayDeathLocation }}</span>
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <p v-else class="text-gray-600">Keine Mutter verzeichnet.</p>
                                </div>

                                <!--VATER-->
                                <div class="w-full mb-4 md:w-1/2 px-2">
                                    <h3 class="mb-0">Vater</h3>
                                    <div v-if="personData.fatherObject">
                                        <div class="p-4 border rounded-lg">
                                            <a @click="navigateToEntity(personData.fatherObject.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer font-medium">
                                                {{ personData.fatherObject.givenName }} {{ personData.fatherObject.surname }}
                                            </a>
                                            <p v-if="personData.fatherObject.displayBirthDate !== '-' || personData.fatherObject.displayBirthLocation !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                *
                                                <span v-if="personData.fatherObject.displayBirthDate !== '-'">{{ personData.fatherObject.displayBirthDate }}</span>
                                                <span v-if="personData.fatherObject.displayBirthLocation && personData.fatherObject.displayBirthLocation !== '-'">
                                                    in
                                                    <a
                                                        v-if="personData.fatherObject.birthLocation"
                                                        @click="navigateToEntity(personData.fatherObject.birthLocation, 'location')"
                                                        class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                                                    >
                                                        {{ personData.fatherObject.displayBirthLocation }}
                                                    </a>
                                                    <span v-else>{{ personData.fatherObject.displayBirthLocation }}</span>
                                                </span>
                                            </p>
                                            <p v-if="personData.fatherObject.displayDeathDate !== '-' || personData.fatherObject.displayDeathLocation !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                †
                                                <span v-if="personData.fatherObject.displayDeathDate !== '-'">{{ personData.fatherObject.displayDeathDate }}</span>
                                                <span v-if="personData.fatherObject.displayDeathLocation && personData.fatherObject.displayDeathLocation !== '-'">
                                                    in
                                                    <a
                                                        v-if="personData.fatherObject.deathLocation"
                                                        @click="navigateToEntity(personData.fatherObject.deathLocation, 'location')"
                                                        class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                                                    >
                                                        {{ personData.fatherObject.displayDeathLocation }}
                                                    </a>
                                                    <span v-else>{{ personData.fatherObject.displayDeathLocation }}</span>
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <p v-else class="text-gray-600">Kein Vater verzeichnet.</p>
                                </div>

                                <!--GESCHWISTER-->
                                <div class="w-full mb-4 px-2">
                                    <h3 class="mb-0">Geschwister</h3>
                                    <div v-if="personData.siblingsObjects?.length > 0" class="flex flex-wrap gap-4">
                                        <div v-for="sibling in personData.siblingsObjects" :key="sibling.id" class="w-full sm:w-[calc(50%-0.5rem)] md:w-[calc(50%-0.5rem)]">
                                            <div class="p-4 border rounded-lg h-full">
                                                <a @click="navigateToEntity(sibling.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer font-medium"> {{ sibling.givenName }} {{ sibling.surname }} </a>
                                                <p v-if="sibling.displayBirthDate !== '-' || sibling.displayBirthLocation !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                    *
                                                    <span v-if="sibling.displayBirthDate !== '-'">{{ sibling.displayBirthDate }}</span>
                                                    <span v-if="sibling.displayBirthLocation && sibling.displayBirthLocation !== '-'">
                                                        in
                                                        <a v-if="sibling.birthLocation" @click="navigateToEntity(sibling.birthLocation, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                                            {{ sibling.displayBirthLocation }}
                                                        </a>
                                                        <span v-else>{{ sibling.displayBirthLocation }}</span>
                                                    </span>
                                                </p>
                                                <p v-if="sibling.displayDeathDate !== '-' || sibling.displayDeathLocation !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                    †
                                                    <span v-if="sibling.displayDeathDate !== '-'">{{ sibling.displayDeathDate }}</span>
                                                    <span v-if="sibling.displayDeathLocation && sibling.displayDeathLocation !== '-'">
                                                        in
                                                        <a v-if="sibling.deathLocation" @click="navigateToEntity(sibling.deathLocation, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                                            {{ sibling.deathLocation }}
                                                        </a>
                                                        <span v-else>{{ sibling.displayDeathLocation }}</span>
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <p v-else class="text-gray-600">Keine Geschwister verzeichnet.</p>
                                </div>

                                <!--Ehepartner & Kinder-->
                                <div class="w-full mb-4 px-2">
                                    <h3 class="mb-2">Ehepartner & Familien</h3>
                                    <div v-if="personData.spouseObjects?.length > 0">
                                        <div v-for="rel in personData.spouseObjects" :key="rel.familyId" class="mb-6">
                                            <!-- Partner-Info -->
                                            <div class="p-4 border rounded-lg">
                                                <a @click="navigateToEntity(rel.spouse.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer font-medium text-lg"> {{ rel.spouse.surname }} {{ rel.spouse.givenName }} </a>

                                                <!-- Lebensdaten des Partners -->
                                                <p class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                    <span v-if="rel.spouse.displayBirthDate !== '-'">* {{ rel.spouse.displayBirthDate }}</span>
                                                    <span v-if="rel.spouse.displayBirthLocation !== '-'">
                                                        |
                                                        <a v-if="rel.spouse.birthLocation" @click="navigateToEntity(rel.spouse.birthLocation, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                                            {{ rel.spouse.displayBirthLocation }}
                                                        </a>
                                                        <span v-else>{{ rel.spouse.displayBirthLocation }}</span>
                                                    </span>

                                                    <!-- Eheschließung -->
                                                    <span v-if="rel.marriageDate !== '-'" class="ml-4">
                                                        ⚭ {{ rel.marriageDate }}
                                                        <span v-if="rel.marriageLocation !== '-'">
                                                            |
                                                            <a v-if="rel.marriageLocationId" @click="navigateToEntity(rel.marriageLocationId, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                                                {{ rel.marriageLocation }}
                                                            </a>
                                                            <span v-else> {{ rel.marriageLocation }}</span>
                                                        </span>
                                                    </span>

                                                    <!-- Scheidung -->
                                                    <span v-if="rel.divorceDate !== '-'" class="ml-4 text-gray-500 dark:text-gray-400">
                                                        ⚮ {{ rel.divorceDate }}
                                                        <span v-if="rel.divorceLocation !== '-'">
                                                            |
                                                            <a v-if="rel.divorceLocationId" @click="navigateToEntity(rel.divorceLocationId, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                                                {{ rel.divorceLocation }}
                                                            </a>
                                                            <span v-else> {{ rel.divorceLocation }}</span>
                                                        </span>
                                                    </span>
                                                </p>
                                                <p v-if="rel.spouse.displayDeathDate !== '-'" class="text-sm text-gray-600 dark:text-gray-400 mt-1 mb-0">
                                                    † {{ rel.spouse.displayDeathDate }}
                                                    <span v-if="rel.spouse.displayDeathLocation !== '-'">
                                                        |
                                                        <a v-if="rel.spouse.deathLocation" @click="navigateToEntity(rel.spouse.deathLocation, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                                            {{ rel.spouse.displayDeathLocation }}
                                                        </a>
                                                        <span v-else>{{ rel.spouse.displayDeathLocation }}</span>
                                                    </span>
                                                </p>

                                                <!-- Kinder aus dieser Beziehung -->
                                                <div v-if="rel.children?.length > 0" class="mt-4">
                                                    <h4 class="text-base font-medium mb-2">Kinder:</h4>

                                                    <!-- Container für die Karten, nutzt Flexbox für das Layout -->
                                                    <div class="flex flex-wrap -mx-2">
                                                        <!-- Loop, um für jedes Kind eine Karte zu erstellen -->
                                                        <div v-for="child in rel.children" :key="child.id" class="w-full md:w-1/2 px-2 mb-3">
                                                            <!-- Die eigentliche Karte mit Rahmen und Innenabstand -->
                                                            <div class="border rounded-lg p-3 h-full">
                                                                <div>
                                                                    <span class="text-gray-500 w-6 text-sm mr-1">{{ child.genderSymbol }}</span>
                                                                    <a @click="navigateToEntity(child.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer font-medium"> {{ child.surname }} {{ child.givenName }} </a>
                                                                </div>
                                                                <div class="text-sm text-gray-600 dark:text-gray-400 mt-1 pl-7" v-if="child.displayBirthDate !== '-'">* {{ child.displayBirthDate }}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <Divider v-if="rel.familyEvents?.length > 0" class="my-4" />

                                                <!-- Familien-Events (Verlobung, Heirat etc.) -->
                                                <div v-if="rel.familyEvents?.length > 0" class="mt-4">
                                                    <div v-for="(event, index) in rel.familyEvents" :key="index" class="text-sm mb-2">
                                                        <p class="mb-0">
                                                            <strong>{{ event.displayLabel }}: </strong>
                                                            <span v-if="event.value" class="ml-1">{{ event.value }}</span>
                                                            <span v-if="event.displayDate !== '-'"> <span v-if="event.value"> | </span>{{ event.displayDate }} </span>
                                                            <span v-if="event.displayLocation !== '-'">
                                                                |
                                                                <a v-if="event.location" @click="navigateToEntity(event.location, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                                                    {{ event.displayLocation }}
                                                                </a>
                                                                <span v-else>{{ event.displayLocation }}</span>
                                                            </span>
                                                        </p>
                                                        <div v-if="event.witnesses?.length > 0" class="pl-4 mt-1 text-sm text-gray-600 dark:text-gray-400"><strong>Zeuge(n):</strong> {{ event.witnesses.join(', ') }}</div>
                                                        <!-- Quellen für das Event -->
                                                        <div v-for="sourceRef in event.resolvedSources" :key="sourceRef.sourceId" class="pl-4 text-gray-600 dark:text-gray-400">
                                                            ※
                                                            <a @click="navigateToEntity(sourceRef.sourceId, 'source')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"> {{ sourceRef.sourceObject.title }} </a>:
                                                            <span v-if="sourceRef.page">{{ sourceRef.page }}</span>
                                                            <span v-else>—</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <Divider class="my-2" />

                                                <!-- Link zur Familien-Detailseite -->
                                                <div class="mt-3">
                                                    <a @click="navigateToEntity(rel.familyId, 'family')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer text-sm">
                                                        <i class="pi pi-arrow-up-right" style="font-size: 0.8rem"></i>
                                                        Mehr Informationen zur Familie
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <p v-else class="text-gray-600">Keine Ehepartner verzeichnet.</p>
                                </div>

                                <!-- NEUER BLOCK FÜR UNZUGEORDNETE KINDER -->
                                <div v-if="personData.unassignedChildren?.length > 0" class="w-full px-2">
                                    <!-- Fügt eine Trennlinie hinzu, wenn es vorher Ehepartner gab -->
                                    <Divider v-if="personData.spouseObjects?.length > 0" class="my-4" />

                                    <h3 class="mb-2">Weitere Kinder</h3>

                                    <!-- Container für die Karten (gleicher Stil wie bei Kindern in Ehen) -->
                                    <div class="flex flex-wrap -mx-2">
                                        <div v-for="child in personData.unassignedChildren" :key="child.id" class="w-full md:w-1/2 px-2 mb-3">
                                            <div class="border rounded-lg p-3 h-full">
                                                <div>
                                                    <span class="text-gray-500 w-6 text-sm mr-1">{{ child.genderSymbol }}</span>
                                                    <a @click="navigateToEntity(child.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer font-medium"> {{ child.surname }} {{ child.givenName }} </a>
                                                </div>
                                                <div class="text-sm text-gray-600 dark:text-gray-400 mt-1 pl-7" v-if="child.displayBirthDate !== '-'">* {{ child.displayBirthDate }}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!--Assoziationen-->
                                <div class="w-full mb-4 px-2">
                                    <h3 class="mb-2">Assoziationen</h3>
                                    <div v-if="personData.associationsObjects?.length > 0">
                                        <div v-for="assoc in personData.associationsObjects" :key="assoc.id" class="mb-1">
                                            <span class="font-medium">{{ assoc.relation }}:</span>
                                            <a @click="navigateToEntity(assoc.targetObject.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer ml-2"> {{ assoc.targetObject.givenName }} {{ assoc.targetObject.surname }} </a>
                                        </div>
                                    </div>
                                    <p v-else class="text-gray-600">Keine Assoziationen verzeichnet.</p>
                                </div>
                            </div>
                        </TabPanel>
                    </TabPanel>

                    <!-- FAKTEN -->
                    <TabPanel value="1" class="pt-3 mt-2">
                        <h3 class="mb-2">Fakten</h3>
                        <div v-if="personData.processedFacts?.length > 0">
                            <div class="space-y-4">
                                <div v-for="fact in personData.processedFacts" :key="`${fact.id}`" class="border rounded-lg p-4">
                                    <h4 class="font-normal mb-0">
                                        <strong>{{ fact.displayLabel || 'Unbenannter Fakt' }}</strong>
                                        <span v-if="fact.id && fact.tag.toUpperCase() === 'OCCU'"
                                            >: <a @click="navigateToEntity(fact.id, 'occupation')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"> {{ fact.displayValue }} </a></span
                                        >
                                        <span v-if="fact.displayValue !== '-' && fact.tag.toUpperCase() !== 'OCCU'">: {{ fact.displayValue || 'Unbenannter Fakt' }}</span>
                                    </h4>

                                    <!-- Datum -->
                                    <p v-if="fact.displayDate && fact.displayDate !== '-'" class="text-sm text-gray-600 mb-1"><strong>Datum:</strong> {{ fact.displayDate }}</p>

                                    <!-- Ort -->
                                    <p v-if="fact.displayLocation && fact.displayLocation !== '-'" class="text-sm text-gray-600 mb-1">
                                        <strong>Ort: </strong>
                                        <a v-if="fact.location" @click="navigateToEntity(fact.location, 'location')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">{{ fact.displayLocation }}</a>
                                        <span v-else>{{ fact.displayLocation }}</span>
                                    </p>

                                    <!--URSACHE-->
                                    <p v-if="fact.cause && fact.cause !== '-'" class="text-sm text-gray-600 mb-1"><strong>Ursache:</strong> {{ fact.cause }}</p>

                                    <!-- Referenzierte Notizen -->
                                    <div v-if="fact.referencedNoteIds?.length > 0">
                                        <strong class="text-gray-600 dark:text-gray-400">Notizen:</strong>
                                        <span v-for="(refNoteId, index) in fact.referencedNoteIds" :key="refNoteId">
                                            <a @click="navigateToEntity(refNoteId, 'note')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                                {{ refNoteId }}
                                            </a>
                                            <span v-if="index < fact.referencedNoteIds.length - 1">, </span>
                                        </span>
                                    </div>

                                    <!-- Referenzierte Medien -->
                                    <div v-if="fact.referencedMediaIds?.length > 0">
                                        <strong class="text-gray-600 dark:text-gray-400">Medien:</strong>
                                        <span v-for="(refMediaId, index) in fact.referencedMediaIds" :key="refMediaId">
                                            <a @click="navigateToEntity(refMediaId, 'media')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                                {{ refMediaId }}
                                            </a>
                                            <span v-if="index < fact.referencedMediaIds.length - 1">, </span>
                                        </span>
                                    </div>

                                    <!-- Referenzierte Quellen -->
                                    <div v-if="fact.referencedSourceIds?.length > 0">
                                        <strong class="text-gray-600 dark:text-gray-400">Quellen:</strong>
                                        <span v-for="(refSourceId, index) in fact.referencedSourceIds" :key="refSourceId">
                                            <a @click="navigateToEntity(refSourceId, 'source')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                                {{ refSourceId }}
                                            </a>
                                            <span v-if="index < fact.referencedSourceIds.length - 1">, </span>
                                        </span>
                                    </div>

                                    <div v-if="fact.witnesses?.length > 0" class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                        <strong>Zeugen: </strong>
                                        <span>{{ fact.witnesses.join(', ') }}</span>
                                    </div>
                                    <div v-if="fact.godparents?.length > 0" class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                        <strong>Taufpaten: </strong>
                                        <span>{{ fact.godparents.join(', ') }}</span>
                                    </div>

                                    <!-- Qualität -->
                                    <span v-if="fact.quality !== 'UNKNOWN'" class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                                        {{ fact.quality }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-center p-4 text-gray-500">Keine Fakten für diese Person erfasst.</p>
                    </TabPanel>

                    <!-- Quellen -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <h3 class="mb-2">Quellen</h3>
                        <div v-if="personData.displaySources?.length > 0">
                            <div class="space-y-4">
                                <div v-for="sourceRef in personData.displaySources" :key="`${sourceRef.sourceId}-${sourceRef.page || 'no-page'}`" class="border rounded-lg p-4">
                                    <h4 @click="navigateToEntity(sourceRef.sourceId, 'source')" class="font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer mb-2">
                                        {{ sourceRef.sourceObject?.title || 'Unbenannte Quelle' }}
                                    </h4>
                                    <p v-if="sourceRef.page" class="text-sm text-gray-600 mb-1"><strong>Seite:</strong> {{ sourceRef.page }}</p>
                                    <p v-if="sourceRef.textFromCitation" class="text-sm text-gray-600 mb-1"><strong>Zitat:</strong> {{ sourceRef.textFromCitation }}</p>
                                    <p v-if="sourceRef.sourceObject?.author" class="text-sm text-gray-600 mb-1"><strong>Autor:</strong> {{ sourceRef.sourceObject.author }}</p>
                                    <p v-if="sourceRef.sourceObject?.publication" class="text-sm text-gray-600 mb-1"><strong>Publikation:</strong> {{ sourceRef.sourceObject.publication }}</p>
                                    <p v-if="sourceRef.sourceObject?.abbreviation" class="text-sm text-gray-600 mb-1"><strong>Abkürzung:</strong> {{ sourceRef.sourceObject.abbreviation }}</p>
                                    <p v-if="sourceRef.sourceObject?.text" class="text-sm text-gray-600 mb-1"><strong>Text:</strong> {{ sourceRef.sourceObject.text }}</p>

                                    <div v-if="sourceRef.referencedNoteIds?.length > 0">
                                        <strong class="text-gray-600 dark:text-gray-400">Notizen:</strong>
                                        <span v-for="(refNoteId, index) in sourceRef.referencedNoteIds" :key="refNoteId">
                                            <a @click="navigateToEntity(refNoteId, 'note')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                                {{ refNoteId }}
                                            </a>
                                            <span v-if="index < sourceRef.referencedNoteIds.length - 1">, </span>
                                        </span>
                                    </div>

                                    <!-- Referenzierte Medien -->
                                    <div v-if="sourceRef.referencedMediaIds?.length > 0">
                                        <strong class="text-gray-600 dark:text-gray-400">Medien:</strong>
                                        <span v-for="(refMediaId, index) in sourceRef.referencedMediaIds" :key="refMediaId">
                                            <a @click="navigateToEntity(refMediaId, 'media')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                                {{ refMediaId }}
                                            </a>
                                            <span v-if="index < sourceRef.referencedMediaIds.length - 1">, </span>
                                        </span>
                                    </div>

                                    <!-- Referenzierte Quellen -->
                                    <div v-if="sourceRef.referencedSourceIds?.length > 0">
                                        <strong class="text-gray-600 dark:text-gray-400">Quellen:</strong>
                                        <span v-for="(refSourceId, index) in sourceRef.referencedSourceIds" :key="refSourceId">
                                            <a @click="navigateToEntity(refSourceId, 'source')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                                {{ refSourceId }}
                                            </a>
                                            <span v-if="index < sourceRef.referencedSourceIds.length - 1">, </span>
                                        </span>
                                    </div>

                                    <span class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                                        {{ sourceRef.quality || 'UNKNOWN' }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-center p-4 text-gray-500">Keine Quellen für diese Person erfasst.</p>
                    </TabPanel>

                    <!-- Notizen -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <h3 class="mb-2">Notizen</h3>
                        <div v-if="personData.displayNotes?.length > 0">
                            <div v-for="note in personData.displayNotes" :key="note.id" class="mb-4 p-4 border rounded-lg">
                                <p class="text-sm text-gray-600 mt-1">
                                    {{ note.text || 'Fehler beim Anzeigen der Notiz' }}
                                </p>
                                <div v-if="note.referencedNoteIds?.length > 0">
                                    <strong class="text-gray-600 dark:text-gray-400">Notizen:</strong>
                                    <span v-for="(refNoteId, index) in note.referencedNoteIds" :key="refNoteId">
                                        <a @click="navigateToEntity(refNoteId, 'note')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                            {{ refNoteId }}
                                        </a>
                                        <span v-if="index < note.referencedNoteIds.length - 1">, </span>
                                    </span>
                                </div>

                                <!-- Referenzierte Medien -->
                                <div v-if="note.referencedMediaIds?.length > 0">
                                    <strong class="text-gray-600 dark:text-gray-400">Medien:</strong>
                                    <span v-for="(refMediaId, index) in note.referencedMediaIds" :key="refMediaId">
                                        <a @click="navigateToEntity(refMediaId, 'media')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                            {{ refMediaId }}
                                        </a>
                                        <span v-if="index < note.referencedMediaIds.length - 1">, </span>
                                    </span>
                                </div>

                                <!-- Referenzierte Quellen -->
                                <div v-if="note.referencedSourceIds?.length > 0">
                                    <strong class="text-gray-600 dark:text-gray-400">Quellen:</strong>
                                    <span v-for="(refSourceId, index) in note.referencedSourceIds" :key="refSourceId">
                                        <a @click="navigateToEntity(refSourceId, 'source')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                            {{ refSourceId }}
                                        </a>
                                        <span v-if="index < note.referencedSourceIds.length - 1">, </span>
                                    </span>
                                </div>

                                <!-- Mehr Informationen -->
                                <div>
                                    <a @click="navigateToEntity(note.id, 'note')" class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer ml-1">
                                        <i class="pi pi-arrow-up-right" style="font-size: 0.8rem"></i>
                                        Mehr Informationen
                                    </a>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-center p-4 text-gray-500">Keine Notizen für diese Person erfasst.</p>
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
:deep(.compact-divider.p-divider.p-divider-horizontal) {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}
</style>
