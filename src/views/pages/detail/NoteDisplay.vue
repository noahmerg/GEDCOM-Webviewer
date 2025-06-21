<script setup>
import { defineProps, computed } from 'vue';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import router from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';


const props = defineProps({
    note: {
        type: Object,
        default: () => ({})
    }
});

const noteData = computed(() => props.note);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// Erweitere die noteData um aufgelöste Felder
const enrichedNoteData = computed(() => {
    const enrichedNote = {
        ...noteData.value,
        displayPrimaryImageUrl: noteData.value.resolvedMedia?.find(m => m.isImage)?.relativePath
            ? `/data/${noteData.value.resolvedMedia.find(m => m.isImage).relativePath}`
            : null
    };

    return enrichedNote;
});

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

function navigateToIndividual(individualId) {
    if (individualId) {
        router.push({ name: 'IndividualDetail', params: { id: individualId } });
    }
}

function navigateToFamily(familyId) {
    if (familyId) {
        router.push({ name: 'FamilyDetail', params: { id: familyId } });
    }
}

function navigateToLocation(locationId) {
    if (locationId) {
        router.push({ name: 'LocationDetail', params: { id: locationId } });
    }
}

function navigateToRepository(repositoryId) {
    if (repositoryId) {
        router.push({ name: 'RepositoryDetail', params: { id: repositoryId } });
    }
}

function formatLastChange(lastChange) {
    if (!lastChange || !Array.isArray(lastChange)) return '–';
    const [year, month, day, hour, minute, second] = lastChange;
    return `${day.toString().padStart(2, '0')}.${month.toString().padStart(2, '0')}.${year} ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
}

// Computed um zu prüfen, ob es Referenzen gibt
const hasAnyReferences = computed(() => {
    const refs = props.note.noteReferences;
    if (!refs) return false;

    return (refs.individuals?.length > 0) ||
        (refs.families?.length > 0) ||
        (refs.media?.length > 0) ||
        (refs.sources?.length > 0) ||
        (refs.locations?.length > 0) ||
        (refs.repositories?.length > 0) ||
        (refs.occupations?.length > 0);
});
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" class="mb-6" />
        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left Column: Note Details -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-4 h-full">
                    <!-- Note Title -->
                    <div class="flex flex-col text-center md:text-left mt-4">
                        <div class="font-semibold uppercase text-2xl leading-8">
                            Notiz
                        </div>
                        <div class="font-normal text-2xl leading-8">
                            {{ enrichedNoteData.id }}
                        </div>
                    </div>

                    <!-- Note Info -->
                    <div class="flex flex-col mt-4">
                        <div v-if="enrichedNoteData.lastChange" class="flex justify-between items-center py-3">
                            <p class="m-0 text-base text-gray-700 dark:text-gray-300">Letzte Änderung</p>
                            <p class="m-0 text-base font-medium text-gray-900 dark:text-gray-100">
                                {{ formatLastChange(enrichedNoteData.lastChange) }}
                            </p>
                        </div>
                    </div>

                    <!-- Image Preview -->
                    <div v-if="enrichedNoteData.displayPrimaryImageUrl" class="mt-4">
                        <Image
                            :src="enrichedNoteData.displayPrimaryImageUrl"
                            alt="Primäres Bild der Notiz"
                            imageClass="w-full rounded-lg"
                            preview
                        />
                    </div>
                </div>
            </div>

            <!-- Vertical Divider (for medium screens and up) -->
            <Divider layout="vertical" class="hidden md:flex" />

            <!-- Right Column with Tabs -->
            <div class="flex-1">
                <Tabs value="0">
                    <TabList>
                        <Tab value="0">Inhalt</Tab>
                        <Tab value="1">Referenzen</Tab>
                        <Tab value="2">Quellen</Tab>
                        <Tab value="3">Medien</Tab>
                    </TabList>

                    <TabPanel class="pt-3" value="0">
                        <h3>Notiz-Inhalt</h3>
                        <div class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {{ enrichedNoteData.text || 'Kein Text verfügbar.' }}
                        </div>
                    </TabPanel>

                    <TabPanel class="pt-3" value="1">
                        <h3>Wo diese Notiz referenziert wird</h3>

                        <div v-if="hasAnyReferences" class="space-y-4">
                            <!-- Personen-Referenzen -->
                            <template v-for="individual in props.note.noteReferences?.individuals || []" :key="individual.id">
                                <div v-for="reason in individual.referenceReasons" :key="`${individual.id}-${reason}`"
                                     class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ reason }}</span>
                                        <span class="text-sm text-gray-500">Person</span>
                                    </div>

                                    <div class="mb-2">
                                        <a @click="navigateToIndividual(individual.id)"
                                           class="text-primary-600 hover:underline cursor-pointer font-medium">
                                            {{ individual.givenName }} {{ individual.surname }}
                                        </a>
                                    </div>

                                    <p v-if="individual.birthDate?.formattedDate" class="text-sm text-gray-600 mb-1">
                                        Geboren: {{ individual.birthDate.formattedDate }}
                                    </p>
                                    <p v-if="individual.birthPlace" class="text-sm text-gray-500">
                                        {{ individual.birthPlace }}
                                    </p>
                                </div>
                            </template>

                            <!-- Familien-Referenzen -->
                            <template v-for="family in props.note.noteReferences?.families || []" :key="family.id">
                                <div v-for="reason in family.referenceReasons" :key="`${family.id}-${reason}`"
                                     class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ reason }}</span>
                                        <span class="text-sm text-gray-500">Familie</span>
                                    </div>

                                    <div class="mb-2">
                                        <a @click="navigateToFamily(family.id)"
                                           class="text-primary-600 hover:underline cursor-pointer font-medium">
                                            {{ family.name || `Familie ${family.id}` }}
                                        </a>
                                    </div>

                                    <p v-if="family.marriageDate?.formattedDate" class="text-sm text-gray-600 mb-1">
                                        Eheschließung: {{ family.marriageDate.formattedDate }}
                                    </p>
                                    <p v-if="family.children?.length" class="text-sm text-gray-500">
                                        {{ family.children.length }} Kinder
                                    </p>
                                </div>
                            </template>

                            <!-- Medien-Referenzen -->
                            <div v-for="media in props.note.noteReferences?.media || []" :key="media.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Medium</span>
                                </div>

                                <div class="mb-2">
                                    <a @click="navigateToMedia(media.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        {{ media.title || 'Unbenanntes Medium' }}
                                    </a>
                                </div>

                                <p v-if="media.format" class="text-sm text-gray-600 mb-1">
                                    Format: {{ media.format }}
                                </p>
                                <p v-if="media.type" class="text-sm text-gray-500">
                                    Typ: {{ media.type }}
                                </p>
                            </div>

                            <!-- Quellen-Referenzen -->
                            <div v-for="source in props.note.noteReferences?.sources || []" :key="source.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Quelle</span>
                                </div>

                                <div class="mb-2">
                                    <a @click="navigateToSource(source.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        {{ source.title || 'Unbenannte Quelle' }}
                                    </a>
                                </div>

                                <p v-if="source.author" class="text-sm text-gray-600 mb-1">
                                    Autor: {{ source.author }}
                                </p>
                                <p v-if="source.publication" class="text-sm text-gray-500">
                                    Publikation: {{ source.publication }}
                                </p>
                            </div>

                            <!-- Orte-Referenzen -->
                            <div v-for="location in props.note.noteReferences?.locations || []" :key="location.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Ort</span>
                                </div>

                                <div class="mb-2">
                                    <a @click="navigateToLocation(location.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        {{ location.name || 'Unbenannter Ort' }}
                                    </a>
                                </div>

                                <p v-if="location.latitude && location.longitude" class="text-sm text-gray-500">
                                    Koordinaten: {{ location.latitude }}, {{ location.longitude }}
                                </p>
                            </div>

                            <!-- Repository-Referenzen -->
                            <div v-for="repository in props.note.noteReferences?.repositories || []" :key="repository.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Repository</span>
                                </div>

                                <div class="mb-2">
                                    <a @click="navigateToRepository(repository.id)"
                                       class="text-primary-600 hover:underline cursor-pointer font-medium">
                                        {{ repository.name || 'Unbenanntes Repository' }}
                                    </a>
                                </div>

                                <p v-if="repository.address" class="text-sm text-gray-500">
                                    {{ repository.address }}
                                </p>
                            </div>

                            <!-- Berufe-Referenzen -->
                            <div v-for="occupation in props.note.noteReferences?.occupations || []" :key="occupation.id"
                                 class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Beruf</span>
                                </div>

                                <div class="mb-2">
                                    <span class="font-medium">{{ occupation.occupationName || 'Unbenannter Beruf' }}</span>
                                </div>

                                <p class="text-sm text-gray-500">
                                    Anzahl Personen: {{ occupation.count || 0 }}
                                </p>
                            </div>
                        </div>

                        <p v-else class="text-gray-600">Diese Notiz wird nirgendwo referenziert.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="2">
                        <h3>Quellen</h3>
                        <div v-if="enrichedNoteData.resolvedSources && enrichedNoteData.resolvedSources.length > 0">
                            <div class="space-y-4">
                                <div v-for="sourceRef in enrichedNoteData.resolvedSources" :key="`${sourceRef.sourceId}-${sourceRef.page || 'no-page'}`"
                                     class="border rounded-lg p-4">
                                    <h4 class="font-medium mb-2">{{ sourceRef.sourceObject?.title || 'Unbenannte Quelle' }}</h4>

                                    <p v-if="sourceRef.page" class="text-sm text-gray-600 mb-1">
                                        <strong>Seite:</strong> {{ sourceRef.page }}
                                    </p>
                                    <p v-if="sourceRef.textFromCitation" class="text-sm text-gray-600 mb-1">
                                        <strong>Zitat:</strong> {{ sourceRef.textFromCitation }}
                                    </p>
                                    <p v-if="sourceRef.sourceObject?.author" class="text-sm text-gray-600 mb-1">
                                        <strong>Autor:</strong> {{ sourceRef.sourceObject.author }}
                                    </p>
                                    <p v-if="sourceRef.sourceObject?.publication" class="text-sm text-gray-600 mb-1">
                                        <strong>Publikation:</strong> {{ sourceRef.sourceObject.publication }}
                                    </p>

                                    <span class="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                                        {{ sourceRef.quality || 'UNKNOWN' }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <p v-else class="text-gray-600">Keine Quellen verzeichnet.</p>
                    </TabPanel>

                    <TabPanel class="pt-3" value="3">
                        <h3>Medien</h3>
                        <div v-if="enrichedNoteData.resolvedMedia && enrichedNoteData.resolvedMedia.length > 0">
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div v-for="media in enrichedNoteData.resolvedMedia" :key="media.id"
                                     class="border rounded-lg p-4">
                                    <div v-if="media.isImage && media.relativePath" class="mb-3">
                                        <img :src="`/data/${media.relativePath}`" :alt="media.title"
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

<style scoped>
.whitespace-pre-wrap {
    white-space: pre-wrap;
}
</style>
