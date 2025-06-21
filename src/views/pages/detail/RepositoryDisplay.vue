<script setup>
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import router from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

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

const formatFieldValue = (value) => {
    if (value === null || value === undefined || value === '') {
        return '–';
    }
    return value;
};

function navigateToSource(sourceId) {
    if (sourceId) {
        router.push({ name: 'SourceDetail', params: { id: sourceId } });
    }
}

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
                        <div class="font-semibold uppercase text-2xl leading-8">
                            Repository
                        </div>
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
                                        <a :href="`mailto:${props.repository[field.key]}`"
                                           class="text-primary-600 hover:underline">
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
                                        <a :href="url" target="_blank"
                                           class="text-primary-600 hover:underline text-sm">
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
                        <Tab value="1">Notizen</Tab>
                        <Tab value="2">Medien</Tab>
                    </TabList>

                    <TabPanel class="pt-3" value="0">
                        <h3>Referenzen zu diesem Repository</h3>
                        <div v-if="props.repository.sourcesInRepository && props.repository.sourcesInRepository.length > 0">
                            <div class="space-y-4">
                                <div v-for="source in props.repository.sourcesInRepository" :key="source.id"
                                     class="border rounded-lg p-4">
                                    <a @click="navigateToSource(source.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium text-lg">
                                        {{ source.title || 'Unbenannte Quelle' }}
                                    </a>
                                    <p v-if="source.abbreviation" class="text-sm text-gray-600 mt-1">
                                        ({{ source.abbreviation }})
                                    </p>
                                    <p v-if="source.author" class="text-sm text-gray-600 mt-1">
                                        <strong>Autor:</strong> {{ source.author }}
                                    </p>
                                    <p v-if="source.publication" class="text-sm text-gray-600">
                                        <strong>Publikation:</strong> {{ source.publication }}
                                    </p>
                                    <p v-if="source.text" class="text-sm text-gray-500 mt-2 line-clamp-2">
                                        {{ source.text }}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Quellen in diesem Repository verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="1">
                        <h3>Notizen</h3>
                        <div v-if="props.repository.resolvedNotes && props.repository.resolvedNotes.length > 0">
                            <div class="space-y-4">
                                <div v-for="note in props.repository.resolvedNotes" :key="note.id"
                                     class="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded">
                                    <p class="whitespace-pre-wrap">{{ note.text }}</p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Notizen verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="2">
                        <h3>Medien</h3>
                        <div v-if="props.repository.resolvedMedia && props.repository.resolvedMedia.length > 0">
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div v-for="media in props.repository.resolvedMedia" :key="media.id"
                                     class="border rounded-lg p-4">
                                    <div v-if="media.isImage && media.relativePath" class="mb-3">
                                        <img :src="media.relativePath" :alt="media.title"
                                             class="w-full h-48 object-cover rounded-lg">
                                    </div>
                                    <h4 class="font-medium mb-2">{{ media.title || 'Unbenanntes Medium' }}</h4>
                                    <p v-if="media.format" class="text-sm text-gray-600 mb-1">
                                        <strong>Format:</strong> {{ media.format }}
                                    </p>
                                    <p v-if="media.type" class="text-sm text-gray-600 mb-1">
                                        <strong>Typ:</strong> {{ media.type }}
                                    </p>
                                    <p v-if="media.relativePath" class="text-sm text-gray-600">
                                        <strong>Pfad:</strong> {{ media.relativePath }}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Medien verzeichnet.</p>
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
