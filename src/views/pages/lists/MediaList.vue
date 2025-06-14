// MediaList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Image from 'primevue/image';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { getFormattedDate } from '@/utils/date-utils.js';
import router from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

const gedcomStore = useGedcomStore();

const mediaList = computed(() => gedcomStore.allMediaArray).value;

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

function viewMediaDetails(media) {
    console.log("Details anzeigen für Medium:", media.id, media);
    router.push({name: "MediaDetail", params: {id:media.id}})
}

// Hilfsfunktion zur Formatierung des Medientyps
function getMediaTypeLabel(mediaType) {
    const types = {
        'PHOTO': 'Foto',
        'DOCUMENT': 'Dokument',
        'AUDIO': 'Audio',
        'VIDEO': 'Video',
        'other': 'Sonstige'
    };
    return types[mediaType] || mediaType || 'Unbekannt';
}

// Hilfsfunktion zur Behandlung des korrekten Bildpfads
function getImagePath(relativePath) {
    if (!relativePath) return '/placeholder-image.png';

    // Pfad anpassen, damit er auf den public/data/media-Ordner zeigt
    const path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
    return `/data${path}`;
}

// Prüft, ob die Datei ein unterstütztes Bildformat hat
function isImageFile(media) {
    if (!media.relativePath) return false;

    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    const extension = media.relativePath.split('.').pop().toLowerCase();

    return media.isImage || imageExtensions.includes(extension);
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />
        <h2 class="text-xl font-semibold mb-4">Medien</h2>

        <DataTable
            :value="mediaList"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Medien"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Medien</span>
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Medien gefunden.</div>
            </template>

            <!-- Vorschau Spalte -->
            <Column header="Vorschau" style="width: 100px;" bodyClass="text-center">
                <template #body="{ data }">
                    <div v-if="isImageFile(data)" class="media-preview">
                        <Image
                            :src="getImagePath(data.relativePath)"
                            :alt="data.title || 'Bild'"
                            imageClass="preview-image"
                            preview
                        />
                    </div>
                    <div v-else class="media-icon">
                        <i class="pi pi-file" style="font-size: 2rem"></i>
                    </div>
                </template>
            </Column>

            <!-- ID Spalte -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 10rem;"></Column>

            <!-- Titel Spalte -->
            <Column field="title" header="Titel" :sortable="true" style="min-width: 15rem;"></Column>

            <!-- Typ Spalte -->
            <Column field="type" header="Typ" :sortable="true" style="width: 10rem;">
                <template #body="{ data }">
                    {{ getMediaTypeLabel(data.type) }}
                </template>
            </Column>

            <!-- Format Spalte -->
            <Column field="format" header="Format" :sortable="true" style="width: 10rem;"></Column>

            <!-- Pfad Spalte -->
            <!--
            <Column field="relativePath" header="Pfad" :sortable="true" style="min-width: 15rem;">
                <template #body="{ data }">
                    <div class="truncate max-w-xs">{{ data.relativePath || 'Kein Pfad verfügbar' }}</div>
                </template>
            </Column>
            -->

            <Column field="lastChangeSort" header="Letzte Änderung" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
            </Column>

            <!-- Aktionen Spalte -->
            <Column header="Aktionen" style="width: 8rem;" bodyClass="text-center">
                <template #body="{ data }">
                    <Button
                        icon="pi pi-eye"
                        class="p-button-rounded p-button-text p-button-sm"
                        @click="viewMediaDetails(data)"
                        v-tooltip.top="'Mediendetails anzeigen'"
                    />
                </template>
            </Column>

        </DataTable>
    </div>
</template>

<style scoped>

.truncate {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.media-preview {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 80px;
    height: 60px;
    margin: 0 auto;
}

.preview-image {
    max-width: 80px;
    max-height: 60px;
    object-fit: contain;
}

.media-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 80px;
    height: 60px;
    background-color: #f5f5f5;
    border-radius: 4px;
    margin: 0 auto;
}
</style>
