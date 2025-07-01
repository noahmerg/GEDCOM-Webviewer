<script setup>
import { defineProps, computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import router from '@/router/index.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';

const props = defineProps({
    family: {
        type: Object,
        default: () => ({})
    }
});

const familyData = computed(() => props.family);

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const detailFields = [
    {
        label: 'Ehemann',
        key: 'displayHusbandName',
        linkKey: 'husband',
        linkType: 'individual'
    },
    {
        label: 'Ehefrau',
        key: 'displayWifeName',
        linkKey: 'wife',
        linkType: 'individual'
    },
    {
        label: 'Heiratsdatum',
        key: 'displayMarriageDate'
    },
    {
        label: 'Heiratsort',
        key: 'displayMarriageLocation',
        linkKey: 'marriageLocation',
        linkType: 'location'
    },
    {
        label: 'Scheidungsdatum',
        key: 'displayDivorceDate'
    },
    {
        label: 'Scheidungsort',
        key: 'displayDivorceLocation',
        linkKey: 'divorceLocation',
        linkType: 'location'
    },
    {
        label: 'Kinder',
        key: 'displayChildrenCount'
    }
];

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '–';
    }
    return value;
};

function navigateToEntity(entityId, entityType) {
    if (entityId) {
        if (entityType === 'individual') {
            router.push({ name: 'IndividualDetail', params: { id: entityId } });
        } else if (entityType === 'location') {
            router.push({ name: 'LocationDetail', params: { id: entityId } });
        }
    }
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Family Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <Image v-if="familyData.displayPrimaryImageUrl" :src="familyData.displayPrimaryImageUrl" alt="Primäres Bild der Familie" imageClass="preview-image max-w-full mx-auto rounded-lg" preview />

                    <!-- Family Name -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">Familie</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ familyData.displayFamilyName }}
                        </div>
                    </div>

                    <!-- Detail Fields List -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key || index">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <div class="m-0 font-medium text-base text-right text-gray-900 dark:text-gray-100">
                                    <template v-if="field.linkKey && familyData[field.linkKey]">
                                        <a @click="navigateToEntity(familyData[field.linkKey], field.linkType)" class="link">
                                            {{ formatFieldValue(familyData[field.key]) }}
                                        </a>
                                    </template>
                                    <template v-else>
                                        <p>
                                            {{ formatFieldValue(familyData[field.key]) }}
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
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Kinder</Tab>
                        <Tab value="1">Ereignisse</Tab>
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <TabPanel value="0" class="pt-3">
                        <h3>Kinder</h3>
                        <div v-if="familyData.childrenObjects && familyData.childrenObjects.length > 0">
                            <div v-for="child in familyData.childrenObjects" :key="child.id" class="mb-4 p-4 border rounded-lg">
                                <a @click="navigateToEntity(child.id, 'individual')" class="link font-medium"> {{ child.givenName }} {{ child.surname }} </a>
                                <p class="text-sm text-gray-600 mt-1">Geboren: {{ child.birthDate?.formattedDate || '–' }}</p>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Kinder verzeichnet.</p>
                    </TabPanel>

                    <TabPanel value="1" class="pt-3 mt-2">
                        <h3 class="mb-2">Ereignisse</h3>
                        <div v-if="familyData.processedFacts?.length > 0">
                            <div class="space-y-4">
                                <div v-for="fact in familyData.processedFacts" :key="`${fact.id || fact.tag}`" class="border rounded-lg p-4">
                                    <h4 class="font-normal mb-0">
                                        <strong>{{ fact.displayLabel || 'Unbenannter Fakt' }}</strong>
                                        <span v-if="fact.displayValue !== '-'">: {{ fact.displayValue }}</span>
                                    </h4>

                                    <!-- Datum -->
                                    <p v-if="fact.displayDate && fact.displayDate !== '-'" class="text-sm text-gray-600 mb-1"><strong>Datum:</strong> {{ fact.displayDate }}</p>

                                    <!-- Ort -->
                                    <p v-if="fact.displayLocation && fact.displayLocation !== '-'" class="text-sm text-gray-600 mb-1">
                                        <strong>Ort: </strong>
                                        <a v-if="fact.location" @click="navigateToEntity(fact.location, 'location')" class="link">{{ fact.displayLocation }}</a>
                                        <span v-else>{{ fact.displayLocation }}</span>
                                    </p>

                                    <!-- Ursache (falls vorhanden, z.B. bei ANUL) -->
                                    <p v-if="fact.cause && fact.cause !== '-'" class="text-sm text-gray-600 mb-1"><strong>Ursache:</strong> {{ fact.cause }}</p>

                                    <!-- Zeugen -->
                                    <div v-if="fact.witnesses?.length > 0" class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                        <strong>Zeugen: </strong>
                                        <span>{{ fact.witnesses.join(', ') }}</span>
                                    </div>

                                    <!-- Taufpaten (für Familien weniger relevant, aber schadet nicht) -->
                                    <div v-if="fact.godparents?.length > 0" class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                        <strong>Taufpaten: </strong>
                                        <span>{{ fact.godparents.join(', ') }}</span>
                                    </div>

                                    <!-- Qualität -->
                                    <span v-if="fact.quality !== 'UNKNOWN'" class="inline-block mt-2 px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                                        {{ fact.quality }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-center p-4 text-gray-500">Keine Ereignisse für diese Familie erfasst.</p>
                    </TabPanel>

                    <!-- MEDIEN -->
                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="familyData.displayMedia" />
                    </TabPanel>

                    <!-- QUELLEN -->
                    <TabPanel value="3" class="pt-3 mt-2">
                        <SourcesTab :sources="familyData.displaySources" />
                    </TabPanel>

                    <!-- NOTIZEN -->
                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="familyData.displayNotes" />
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
