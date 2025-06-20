<script setup>
import { defineProps, computed } from 'vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import router from '@/router/index.js';

const props = defineProps({
    note: {
        type: Object,
        default: () => ({})
    }
});

const gedcomStore = useGedcomStore();
const noteData = computed(() => props.note);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Computed Properties für aufgelöste Beziehungen
const resolvedMedia = computed(() => {
    return gedcomStore.getResolvedMediaForEntity(noteData.value);
});

const resolvedSources = computed(() => {
    return gedcomStore.getResolvedSourcesForEntity(noteData.value);
});

const primaryImage = computed(() => {
    return gedcomStore.getResolvedPrimaryImageForEntity(noteData.value);
});

// Erweitere die noteData um aufgelöste Felder
const enrichedNoteData = computed(() => {
    const enrichedNote =  {

        ...noteData.value,
        resolvedMedia: resolvedMedia.value,
        resolvedSources: resolvedSources.value,
        displayPrimaryImageUrl: primaryImage.value?.relativePath ? `/data/${primaryImage.value.relativePath}` : null
    }

    console.log(enrichedNote);

    return enrichedNote;
}
);

function navigateToSource(sourceId) {
    if (sourceId) {
        router.push({ name: 'SourceDetail', params: { id: sourceId } });
    }
}

function navigateToMedia(mediaId) {
    if (mediaId) {
        router.push({ name: 'MediaDetail', params: { id: mediaId } });
    }
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />

        <!-- Main Content Card -->
        <div class="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div class="flex flex-col lg:flex-row gap-6">
                <!-- Image Section -->
                <div v-if="enrichedNoteData.displayPrimaryImageUrl" class="flex-shrink-0 lg:w-64">
                    <Image
                        :src="enrichedNoteData.displayPrimaryImageUrl"
                        alt="Primäres Bild der Notiz"
                        imageClass="w-full rounded-lg"
                        preview
                    />
                </div>

                <!-- Content Section -->
                <div class="flex-1 space-y-6">
                    <!-- Title -->
                    <div>
                        <h1 class="text-2xl lg:text-3xl font-bold mb-2">
                            Notiz {{ enrichedNoteData.id }}
                        </h1>
                        <p v-if="enrichedNoteData.lastChange" class="text-gray-600 dark:text-gray-400">
                            Letzte Änderung: {{ new Date(enrichedNoteData.lastChange).toLocaleDateString() }}
                        </p>
                    </div>

                    <div class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {{ enrichedNoteData.text }}
                    </div>
                    <!-- Sources Preview -->
                    <div v-if="resolvedSources && resolvedSources.length > 0" class="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                        <h3 class="font-medium mb-2">Quellen</h3>
                        <div class="space-y-1">
                            <div v-for="source in resolvedSources.slice(0, 3)" :key="source.sourceId" class="text-sm">
                                <a @click="navigateToSource(source.sourceId)"
                                   class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                    {{ source.sourceObject?.title || `Quelle ${source.sourceId}` }}
                                </a>
                            </div>
                            <p v-if="resolvedSources.length > 3" class="text-xs text-gray-500">
                                ... und {{ resolvedSources.length - 3 }} weitere
                            </p>
                        </div>
                    </div>

                    <!-- Media Preview -->
                    <div v-if="resolvedMedia && resolvedMedia.length > 0" class="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                        <h3 class="font-medium mb-2">Medien</h3>
                        <div class="space-y-1">
                            <div v-for="media in resolvedMedia.slice(0, 3)" :key="media.id" class="text-sm">
                                <a @click="navigateToMedia(media.id)"
                                   class="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                    {{ media.title || `Media ${media.id}` }}
                                    <span v-if="media.format" class="text-gray-500">({{ media.format }})</span>
                                </a>
                            </div>
                            <p v-if="resolvedMedia.length > 3" class="text-xs text-gray-500">
                                ... und {{ resolvedMedia.length - 3 }} weitere
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.whitespace-pre-wrap {
    white-space: pre-wrap;
}
</style>
