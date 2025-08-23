<script setup>
// This component displays a list of all media objects in a sortable and filterable table.

import { computed, ref } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateRoute } from '@/router/index.js';
import { getFormattedDate } from '@/utils/date-utils.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { FilterMatchMode, FilterOperator } from '@primevue/core/api';

// --- PrimeVue Components ---
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Image from 'primevue/image';
import InputText from 'primevue/inputtext';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import Select from 'primevue/select';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

// --- Pinia Store & Breadcrumbs ---
const gedcomStore = useGedcomStore();
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// --- Filter Logic ---
const filters = ref();

// Defines the options for the type filter dropdown.
const mediaTypes = ref(['PHOTO', 'DOCUMENT', 'AUDIO', 'VIDEO', 'other']);

/**
 * Initializes the filters for the data table.
 */
const initFilters = () => {
    filters.value = {
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        id: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
        title: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        type: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.EQUALS }] },
        format: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        lastChangeForFilter: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.DATE_IS }] }
    };
};
initFilters();

// --- Data Preparation ---

/**
 * Creates a JavaScript Date object from a date array.
 * @param {Array} dateArray - The date array.
 * @returns {Date|null} The created Date object or null.
 */
const createDateObjectFromArray = (dateArray) => {
    if (dateArray && Array.isArray(dateArray) && dateArray.length >= 3) {
        return new Date(dateArray[0], dateArray[1] - 1, dateArray[2]);
    }
    return null;
};

// Computed property to get the list of media with processed data for display.
const mediaList = computed(() => {
    return gedcomStore.allMediaArray.value.map((media) => ({
        ...media,
        lastChangeForFilter: createDateObjectFromArray(media.lastChange)
    }));
});

// --- Display Helper Functions ---

/**
 * Gets the display label for a media type.
 * @param {string} mediaType - The media type.
 * @returns {string} The display label.
 */
function getMediaTypeLabel(mediaType) {
    const types = {
        PHOTO: 'Foto',
        DOCUMENT: 'Dokument',
        AUDIO: 'Audio',
        VIDEO: 'Video',
        other: 'Sonstige'
    };
    return types[mediaType] || mediaType || 'Unbekannt';
}

/**
 * Gets the full path for an image.
 * @param {string} relativePath - The relative path of the image.
 * @returns {string} The full image path.
 */
function getImagePath(relativePath) {
    if (!relativePath) return '/placeholder-image.png';
    const path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
    return `/data${path}`;
}

/**
 * Checks if a media object is an image file.
 * @param {object} media - The media object.
 * @returns {boolean} True if the media is an image, false otherwise.
 */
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
        <DataTable
            :value="mediaList"
            v-model:filters="filters"
            filterDisplay="menu"
            :globalFilterFields="['id', 'title', 'type', 'format']"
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
                    <div class="flex gap-2">
                        <Button type="button" icon="pi pi-filter-slash" label="Filter löschen" outlined @click="clearFilter()" />
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText v-model="filters['global'].value" placeholder="Globale Suche" />
                        </IconField>
                    </div>
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Medien gefunden.</div>
            </template>

            <!-- Action column with a button to view details -->
            <Column style="width: 4rem" bodyClass="text-center" :exportable="false">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'media')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <!-- Preview Column -->
            <Column header="Vorschau" style="width: 100px" bodyClass="text-center">
                <template #body="{ data }">
                    <div v-if="isImageFile(data)" class="media-preview">
                        <Image :src="getImagePath(data.relativePath)" :alt="data.title || 'Bild'" imageClass="preview-image" preview />
                    </div>
                    <div v-else class="media-icon">
                        <i class="pi pi-file" style="font-size: 2rem"></i>
                    </div>
                </template>
            </Column>

            <!-- ID Column -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 10rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche ID..." />
                </template>
            </Column>

            <!-- Title Column -->
            <Column field="title" header="Titel" :sortable="true" style="min-width: 15rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Titel..." />
                </template>
            </Column>

            <!-- Type Column -->
            <Column field="type" header="Typ" :sortable="true" style="width: 12rem" :show-filter-match-modes="false">
                <template #body="{ data }">
                    {{ getMediaTypeLabel(data.type) }}
                </template>
                <template #filter="{ filterModel }">
                    <Select v-model="filterModel.value" :options="mediaTypes" placeholder="Typ auswählen" showClear>
                        <template #option="slotProps">
                            {{ getMediaTypeLabel(slotProps.option) }}
                        </template>
                    </Select>
                </template>
            </Column>

            <!-- Format Column -->
            <Column field="format" header="Format" :sortable="true" style="width: 10rem" :show-filter-match-modes="false">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Format..." />
                </template>
            </Column>

            <!-- Last Change Column -->
            <Column field="lastChangeForFilter" header="Letzte Änderung" :sortable="true" dataType="date" style="min-width: 13rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
                <template #filter="{ filterModel }">
                    <DatePicker v-model="filterModel.value" dateFormat="dd.mm.yy" placeholder="dd.mm.jjjj" :show-clear="true" />
                </template>
            </Column>
        </DataTable>
    </div>
</template>

<style scoped>
/* Scoped styles for the component */
.media-preview {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 80px;
    height: 60px;
    margin: 0 auto;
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
