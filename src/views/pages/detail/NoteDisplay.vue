<script setup>
import { defineProps, computed } from 'vue';
import Divider from 'primevue/divider';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanel from 'primevue/tabpanel';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { generateRoute } from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import MediaTab from '@/views/pages/tabs/MediaTab.vue';
import SourcesTab from '@/views/pages/tabs/SourcesTab.vue';
import NotesTab from '@/views/pages/tabs/NotesTab.vue';

const props = defineProps({
    note: {
        type: Object,
        default: () => ({})
    }
});

const noteData = computed(() => props.note);
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

const detailFields = [];

// Computed um zu prüfen, ob es Referenzen gibt
const hasAnyReferences = computed(() => {
    const refs = noteData.value.noteReferences;
    if (!refs) return false;

    return refs.individuals?.length > 0 || refs.families?.length > 0 || refs.media?.length > 0 || refs.sources?.length > 0 || refs.locations?.length > 0 || refs.repositories?.length > 0 || refs.occupations?.length > 0;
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
                        <div class="font-semibold uppercase text-2xl leading-8">Notiz</div>
                        <div class="font-normal text-2xl leading-8">
                            {{ noteData.id }}
                        </div>
                    </div>

                    <!-- Detail Fields is empty but is used to render lastChanged -->
                    <DetailFields :fields="detailFields" :data="noteData" />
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
                        <Tab value="2">Medien</Tab>
                        <Tab value="3">Quellen</Tab>
                        <Tab value="4">Notizen</Tab>
                    </TabList>

                    <TabPanel value="0" class="pt-3 mt-2">
                        <h3 class="mb-2">Notiz-Inhalt</h3>
                        <div class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {{ noteData.text || 'Kein Text verfügbar.' }}
                        </div>
                    </TabPanel>

                    <TabPanel value="1" class="pt-3 mt-2">
                        <h3 class="mb-2">Referenzen</h3>

                        <div v-if="hasAnyReferences" class="space-y-4">
                            <!-- Personen-Referenzen -->
                            <template v-for="individual in noteData.noteReferences?.individuals || []" :key="individual.id">
                                <div v-for="reason in individual.referenceReasons" :key="`${individual.id}-${reason}`" class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ reason }}</span>
                                        <span class="text-sm text-gray-500">Person</span>
                                    </div>

                                    <div class="mb-2">
                                        <RouterLink :to="generateRoute(individual.id, 'individual')" class="link font-medium"> {{ individual.givenName }} {{ individual.surname }} </RouterLink>
                                    </div>

                                    <p v-if="individual.birthDate?.formattedDate" class="text-sm text-gray-600 mb-1">Geboren: {{ individual.birthDate.formattedDate }}</p>
                                    <p v-if="individual.birthPlace" class="text-sm text-gray-500">
                                        {{ individual.birthPlace }}
                                    </p>
                                </div>
                            </template>

                            <!-- Familien-Referenzen -->
                            <template v-for="family in noteData.noteReferences?.families || []" :key="family.id">
                                <div v-for="reason in family.referenceReasons" :key="`${family.id}-${reason}`" class="p-4 border rounded-lg">
                                    <div class="flex justify-between items-start mb-2">
                                        <span class="font-medium">{{ reason }}</span>
                                        <span class="text-sm text-gray-500">Familie</span>
                                    </div>

                                    <div class="mb-2">
                                        <RouterLink :to="generateRoute(family.id, 'family')" class="link font-medium">
                                            {{ family.name || `Familie ${family.id}` }}
                                        </RouterLink>
                                    </div>

                                    <p v-if="family.marriageDate?.formattedDate" class="text-sm text-gray-600 mb-1">Eheschließung: {{ family.marriageDate.formattedDate }}</p>
                                    <p v-if="family.children?.length" class="text-sm text-gray-500">{{ family.children.length }} Kinder</p>
                                </div>
                            </template>

                            <!-- Medien-Referenzen -->
                            <div v-for="media in noteData.noteReferences?.media || []" :key="media.id" class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Medium</span>
                                </div>

                                <div class="mb-2">
                                    <RouterLink :to="generateRoute(media.id, 'media')" class="link font-medium">
                                        {{ media.title || 'Unbenanntes Medium' }}
                                    </RouterLink>
                                </div>

                                <p v-if="media.format" class="text-sm text-gray-600 mb-1">Format: {{ media.format }}</p>
                                <p v-if="media.type" class="text-sm text-gray-500">Typ: {{ media.type }}</p>
                            </div>

                            <!-- Quellen-Referenzen -->
                            <div v-for="source in noteData.noteReferences?.sources || []" :key="source.id" class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Quelle</span>
                                </div>

                                <div class="mb-2">
                                    <RouterLink :to="generateRoute(source.id, 'source')" class="link font-medium">
                                        {{ source.title || 'Unbenannte Quelle' }}
                                    </RouterLink>
                                </div>

                                <p v-if="source.author" class="text-sm text-gray-600 mb-1">Autor: {{ source.author }}</p>
                                <p v-if="source.publication" class="text-sm text-gray-500">Publikation: {{ source.publication }}</p>
                            </div>

                            <!-- Orte-Referenzen -->
                            <div v-for="location in noteData.noteReferences?.locations || []" :key="location.id" class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Ort</span>
                                </div>

                                <div class="mb-2">
                                    <RouterLink :to="generateRoute(location.id, 'location')" class="link font-medium">
                                        {{ location.name || 'Unbenannter Ort' }}
                                    </RouterLink>
                                </div>

                                <p v-if="location.latitude && location.longitude" class="text-sm text-gray-500">Koordinaten: {{ location.latitude }}, {{ location.longitude }}</p>
                            </div>

                            <!-- Repository-Referenzen -->
                            <div v-for="repository in noteData.noteReferences?.repositories || []" :key="repository.id" class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Repository</span>
                                </div>

                                <div class="mb-2">
                                    <RouterLink :to="generateRoute(repository.id, 'repository')" class="link font-medium">
                                        {{ repository.name || 'Unbenanntes Repository' }}
                                    </RouterLink>
                                </div>

                                <p v-if="repository.address" class="text-sm text-gray-500">
                                    {{ repository.address }}
                                </p>
                            </div>

                            <!-- Berufe-Referenzen -->
                            <div v-for="occupation in noteData.noteReferences?.occupations || []" :key="occupation.id" class="p-4 border rounded-lg">
                                <div class="flex justify-between items-start mb-2">
                                    <span class="font-medium">Direkte Referenz</span>
                                    <span class="text-sm text-gray-500">Beruf</span>
                                </div>

                                <div class="mb-2">
                                    <span class="font-medium">{{ occupation.occupationName || 'Unbenannter Beruf' }}</span>
                                </div>

                                <p class="text-sm text-gray-500">Anzahl Personen: {{ occupation.count || 0 }}</p>
                            </div>
                        </div>

                        <p v-else class="text-gray-600">Diese Notiz wird nirgendwo referenziert.</p>
                    </TabPanel>

                    <TabPanel value="2" class="pt-3 mt-2">
                        <MediaTab :media="noteData.displayMedia" />
                    </TabPanel>

                    <TabPanel class="pt-3 mt-2" value="3">
                        <SourcesTab :sources="noteData.displaySources" />
                    </TabPanel>

                    <TabPanel value="4" class="pt-3 mt-2">
                        <NotesTab :notes="noteData.displayNotes" />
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
