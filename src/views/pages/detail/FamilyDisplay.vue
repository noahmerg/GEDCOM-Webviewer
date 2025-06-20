<script setup>
import { defineProps, computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import router from '@/router/index.js';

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
                        <div class="font-semibold uppercase text-2xl leading-8">
                            Familie
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ familyData.displayFamilyName }}
                        </div>
                    </div>

                    <!-- Detail Fields List -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key || index">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>

                                <template v-if="field.linkKey && familyData[field.linkKey]">
                                    <a @click="navigateToEntity(familyData[field.linkKey], field.linkType)" class="m-0 text-base font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                        {{ formatFieldValue(familyData[field.key]) }}
                                    </a>
                                </template>
                                <template v-else>
                                    <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                        {{ formatFieldValue(familyData[field.key]) }}
                                    </p>
                                </template>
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

                    <TabPanel class="pt-3" value="0">
                        <h3>Kinder</h3>
                        <div v-if="familyData.childrenObjects && familyData.childrenObjects.length > 0">
                            <div v-for="child in familyData.childrenObjects" :key="child.id" class="mb-4 p-4 border rounded-lg">
                                <a @click="navigateToEntity(child.id, 'individual')" class="text-primary-600 hover:underline cursor-pointer font-medium">
                                    {{ child.givenName }} {{ child.surname }}
                                </a>
                                <p class="text-sm text-gray-600 mt-1">
                                    Geboren: {{ child.birthDate?.formattedDate || '–' }}
                                </p>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Kinder verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="1">
                        <h3>Familienereignisse</h3>
                        <div class="space-y-4">
                            <!-- Hier könnten die Facts der Familie angezeigt werden -->
                            <div v-if="familyData.facts && familyData.facts.length > 0">
                                <div v-for="fact in familyData.facts" :key="fact.id" class="border rounded-lg p-4">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ fact.tag }}</span>
                                        <span class="text-sm text-gray-500">{{ fact.date?.formattedDate || '–' }}</span>
                                    </div>
                                    <p v-if="fact.value" class="text-sm text-gray-600 mb-1">{{ fact.value }}</p>
                                    <p v-if="fact.placeString" class="text-sm text-gray-500">{{ fact.placeString }}</p>
                                </div>
                            </div>
                            <p v-else class="text-gray-600">Keine Ereignisse verzeichnet.</p>
                        </div>
                    </TabPanel>

                    <TabPanel class="pt-3" value="2">
                        <h3>Medien</h3>
                        <div v-if="familyData.media && familyData.media.length > 0">
                            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                <div v-for="media in familyData.media" :key="media.id" class="border rounded-lg p-2">
                                    <img v-if="media.isImage && media.relativePath"
                                         :src="generateImagePath(media.relativePath)"
                                         :alt="media.title"
                                         class="w-full h-32 object-cover rounded mb-2">
                                    <p class="text-sm font-medium">{{ media.title || 'Unbenanntes Medium' }}</p>
                                    <p class="text-xs text-gray-500">{{ media.format }}</p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Medien verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="3">
                        <h3>Quellen</h3>
                        <div v-if="familyData.resolvedSources && familyData.resolvedSources.length > 0">
                            <div class="space-y-4">
                                <div v-for="sourceRef in familyData.resolvedSources" :key="`${sourceRef.sourceId}-${sourceRef.page || 'no-page'}`" class="border rounded-lg p-4">
                                    <h4 class="font-medium mb-2">{{ sourceRef.sourceObject?.title || 'Unbenannte Quelle' }}</h4>

                                    <!-- SourceReference spezifische Daten -->
                                    <p v-if="sourceRef.page" class="text-sm text-gray-600 mb-1">
                                        <strong>Seite:</strong> {{ sourceRef.page }}
                                    </p>
                                    <p v-if="sourceRef.textFromCitation" class="text-sm text-gray-600 mb-1">
                                        <strong>Zitat:</strong> {{ sourceRef.textFromCitation }}
                                    </p>

                                    <!-- Source Objekt Daten -->
                                    <p v-if="sourceRef.sourceObject?.author" class="text-sm text-gray-600 mb-1">
                                        <strong>Autor:</strong> {{ sourceRef.sourceObject.author }}
                                    </p>
                                    <p v-if="sourceRef.sourceObject?.publication" class="text-sm text-gray-600 mb-1">
                                        <strong>Publikation:</strong> {{ sourceRef.sourceObject.publication }}
                                    </p>
                                    <p v-if="sourceRef.sourceObject?.abbreviation" class="text-sm text-gray-600 mb-1">
                                        <strong>Abkürzung:</strong> {{ sourceRef.sourceObject.abbreviation }}
                                    </p>
                                    <p v-if="sourceRef.sourceObject?.text" class="text-sm text-gray-600 mb-1">
                                        <strong>Text:</strong> {{ sourceRef.sourceObject.text }}
                                    </p>

                                    <!-- Quality Badge -->
                                    <span class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                                        {{ sourceRef.quality || 'UNKNOWN' }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Quellen verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="4">
                        <h3>Notizen</h3>
                        <div v-if="familyData.notes && familyData.notes.length > 0">
                            <div class="space-y-4">
                                <div v-for="note in familyData.notes" :key="note.id" class="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded">
                                    <p class="whitespace-pre-wrap">{{ note.text }}</p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Notizen verzeichnet.</p>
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
