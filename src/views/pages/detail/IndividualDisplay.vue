<script setup>
import { defineProps, computed, onMounted } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { generateRoute } from '@/router/index.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';
import PersonSummaryCard from '@/components/PersonSummaryCard.vue';
import SpouseSummaryCard from '@/components/SpouseSummaryCard.vue';

const props = defineProps({
    person: {
        type: Object,
        default: () => ({})
    }
});

const personData = computed(() => props.person);

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const detailFields = [
    {
        label: 'Geschlecht',
        key: 'genderSymbol'
    },
    {
        label: 'Geburtstag',
        key: 'displayBirthDate'
    },
    {
        label: 'Geburtsort',
        key: 'displayBirthLocation',
        linkKey: 'birthLocation',
        linkType: 'location'
    },
    {
        label: 'Todestag',
        key: 'displayDeathDate'
    },
    {
        label: 'Todesort',
        key: 'displayDeathLocation',
        linkKey: 'deathLocation',
        linkType: 'location'
    },
    {
        label: 'Todesursache',
        key: 'deathCause'
    },
    {
        label: 'Beruf',
        key: 'displayOccupation',
        linkKey: 'occupation',
        linkType: 'occupation'
    }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }
    return value;
};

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
                        <div v-for="(field, index) in detailFields" :key="field.key || index">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <div class="m-0 font-medium text-base text-right text-gray-900 dark:text-gray-100">
                                    <template v-if="field.linkKey && personData[field.linkKey]">
                                        <RouterLink :to="generateRoute(personData[field.linkKey], field.linkType)" class="link">
                                            {{ formatFieldValue(personData[field.key]) }}
                                        </RouterLink>
                                    </template>
                                    <template v-else-if="field.key === 'genderSymbol'">
                                        <p v-tooltip="personData.genderText">
                                            {{ personData.genderSymbol }}
                                        </p>
                                    </template>
                                    <template v-else>
                                        <p>
                                            {{ formatFieldValue(personData[field.key]) }}
                                        </p>
                                    </template>
                                </div>
                            </div>
                            <Divider v-if="index < detailFields.length - 1" class="compact-divider" />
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
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <!-- Familie & Beziehungen -->
                    <TabPanel value="0" class="pt-3 mt-2">
                        <div class="flex flex-wrap -mx-2">
                            <!--MUTTER-->
                            <div class="w-full mb-4 md:w-1/2 px-2">
                                <h3 class="mb-0">Mutter</h3>
                                <PersonSummaryCard v-if="personData.motherObject" :person="personData.motherObject" />
                                <p v-else class="text-gray-600">Keine Mutter verzeichnet.</p>
                            </div>

                            <!--VATER-->
                            <div class="w-full mb-4 md:w-1/2 px-2">
                                <h3 class="mb-0">Vater</h3>
                                <PersonSummaryCard v-if="personData.fatherObject" :person="personData.fatherObject" />
                                <p v-else class="text-gray-600">Kein Vater verzeichnet.</p>
                            </div>

                            <!--GESCHWISTER-->
                            <div class="w-full mb-4 px-2">
                                <h3 class="mb-2">Geschwister</h3>
                                <div v-if="personData.siblingsObjects?.length > 0" class="flex flex-wrap -mx-2">
                                    <div v-for="sibling in personData.siblingsObjects" :key="sibling.id" class="w-full sm:w-1/2 px-2 mb-4 flex">
                                        <PersonSummaryCard :person="sibling" show-gender="true" />
                                    </div>
                                </div>
                                <p v-else class="text-gray-600">Keine Geschwister verzeichnet.</p>
                            </div>

                            <!--Ehepartner & Kinder-->
                            <div class="w-full mb-4 px-2">
                                <h3 class="mb-2">Ehepartner & Familien</h3>
                                <div v-if="personData.spouseObjects?.length > 0" class="space-y-6">
                                    <SpouseSummaryCard v-for="rel in personData.spouseObjects" :key="rel.familyId" :relationship="rel" />
                                </div>
                                <p v-else class="text-gray-600">Keine Ehepartner verzeichnet.</p>
                            </div>

                            <div v-if="personData.unassignedChildren?.length > 0" class="w-full px-2">
                                <Divider v-if="personData.spouseObjects?.length > 0" class="my-4" />

                                <h3 class="mb-2">Weitere Kinder</h3>

                                <div class="flex flex-wrap -mx-2">
                                    <div v-for="child in personData.unassignedChildren" :key="child.id" class="w-full sm:w-1/2 px-2 mb-4 flex">
                                        <PersonSummaryCard :person="child" :show-gender="true" />
                                    </div>
                                </div>
                            </div>

                            <!--Assoziationen-->
                            <div class="w-full mb-4 px-2">
                                <h3 class="mb-2">Assoziationen</h3>
                                <div v-if="personData.associationsObjects?.length > 0">
                                    <div v-for="assoc in personData.associationsObjects" :key="assoc.id" class="mb-1">
                                        <span class="font-medium">{{ assoc.relation }}:</span>
                                        <RouterLink :to="generateRoute(assoc.targetObject.id, 'individual')" class="link ml-2"> {{ assoc.targetObject.givenName }} {{ assoc.targetObject.surname }} </RouterLink>
                                    </div>
                                </div>
                                <p v-else class="text-gray-600">Keine Assoziationen verzeichnet.</p>
                            </div>
                        </div>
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
                                            >: <RouterLink :to="generateRoute(fact.id, 'occupation')" class="link"> {{ fact.displayValue }} </RouterLink></span
                                        >
                                        <span v-if="fact.displayValue !== '-' && fact.tag.toUpperCase() !== 'OCCU'">: {{ fact.displayValue || 'Unbenannter Fakt' }}</span>
                                    </h4>

                                    <!-- Datum -->
                                    <p v-if="fact.displayDate && fact.displayDate !== '-'" class="text-sm text-gray-600 mb-1"><strong>Datum:</strong> {{ fact.displayDate }}</p>

                                    <!-- Ort -->
                                    <p v-if="fact.displayLocation && fact.displayLocation !== '-'" class="text-sm text-gray-600 mb-1">
                                        <strong>Ort: </strong>
                                        <RouterLink v-if="fact.location" :to="generateRoute(fact.location, 'location')" class="link">{{ fact.displayLocation }}</RouterLink>
                                        <span v-else>{{ fact.displayLocation }}</span>
                                    </p>

                                    <!--URSACHE-->
                                    <p v-if="fact.cause && fact.cause !== '-'" class="text-sm text-gray-600 mb-1"><strong>Ursache:</strong> {{ fact.cause }}</p>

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

                    <!-- MEDIEN -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="personData.displayMedia" />
                    </TabPanel>

                    <!-- Quellen -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <SourcesTab :sources="personData.displaySources" />
                    </TabPanel>

                    <!-- Notizen -->
                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="personData.displayNotes" />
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
