<script setup>
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import router from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const props = defineProps({
    repository: {
        type: Object,
        default: () => ({})
    }
});

const detailFields = [
    { label: 'Name', key: 'name' },
    { label: 'Adresse', key: 'address' },
    { label: 'Telefon', key: 'phoneNumber' },
    { label: 'E-Mail', key: 'email' }
];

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

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '–';
    }
    return value;
};

function formatLastChange(lastChange) {
    if (!lastChange || !Array.isArray(lastChange)) return '–';
    const [year, month, day, hour, minute, second] = lastChange;
    return `${day.toString().padStart(2, '0')}.${month.toString().padStart(2, '0')}.${year} ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Repository Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <!-- Repository Title -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">Repository</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ props.repository.name || 'Unbenanntes Repository' }}
                        </div>
                    </div>

                    <!-- Detail Fields List -->
                    <div class="flex flex-col mt-4">
                        <div v-for="(field, index) in detailFields" :key="field.key">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">{{ field.label }}</p>
                                <div class="m-0 text-base font-medium text-gray-900 dark:text-gray-100 text-right">
                                    <template v-if="field.key === 'address'">
                                        <div class="whitespace-pre-line">{{ formatFieldValue(props.repository[field.key]) }}</div>
                                    </template>
                                    <template v-else-if="field.key === 'email' && props.repository[field.key]">
                                        <a :href="`mailto:${props.repository[field.key]}`" class="link">
                                            {{ props.repository[field.key] }}
                                        </a>
                                    </template>
                                    <template v-else>
                                        {{ formatFieldValue(props.repository[field.key]) }}
                                    </template>
                                </div>
                            </div>
                            <Divider v-if="index < detailFields.length - 1" class="compact-divider" />
                        </div>

                        <!-- URLs -->
                        <div v-if="props.repository.urls && props.repository.urls.length > 0">
                            <div class="flex justify-between items-start py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">URLs</p>
                                <div class="text-right">
                                    <div v-for="url in props.repository.urls" :key="url" class="mb-1">
                                        <a :href="url" target="_blank" class="link text-sm">
                                            {{ url }}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Additional Info -->
                        <div v-if="props.repository.lastChange">
                            <div class="flex justify-between items-center py-3">
                                <p class="m-0 text-base text-gray-700 dark:text-gray-300">Letzte Änderung</p>
                                <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                    {{ formatLastChange(props.repository.lastChange) }}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column with Tabs -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Referenzen</Tab>
                        <Tab value="1">Medien</Tab>
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Notizen</Tab>
                    </TabList>

                    <TabPanel value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Referenzen zu diesem Repository</h3>
                        <div v-if="props.repository.sourcesInRepository && props.repository.sourcesInRepository.length > 0">
                            <div class="space-y-4">
                                <div v-for="source in props.repository.sourcesInRepository" :key="source.id" class="border rounded-lg p-4">
                                    <a @click="navigateToEntity(source.id, 'source')" class="link font-medium text-lg">
                                        {{ source.title || 'Unbenannte Quelle' }}
                                    </a>
                                    <p v-if="source.abbreviation" class="text-sm text-gray-600 mt-1">({{ source.abbreviation }})</p>
                                    <p v-if="source.author" class="text-sm text-gray-600 mt-1"><strong>Autor:</strong> {{ source.author }}</p>
                                    <p v-if="source.publication" class="text-sm text-gray-600"><strong>Publikation:</strong> {{ source.publication }}</p>
                                    <p v-if="source.text" class="text-sm text-gray-500 mt-2 line-clamp-2">
                                        {{ source.text }}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Quellen in diesem Repository verzeichnet.</p>
                    </TabPanel>

                    <TabPanel value="1" class="pt-3">
                        <MediaTab :media="repository.displayMedia" />
                    </TabPanel>

                    <TabPanel value="2" class="pt-3">
                        <SourcesTab :sources="repository.displaySources" />
                    </TabPanel>

                    <TabPanel value="3" class="pt-3">
                        <NotesTab :notes="repository.displayNotes" />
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

.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
