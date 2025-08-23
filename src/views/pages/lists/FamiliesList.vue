<script setup>
// This component displays a list of all families in a sortable and filterable table.

import { computed, ref } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateRoute } from '@/router/index.js';
import { getFormattedDate } from '@/utils/date-utils.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { formatIndividualName } from '@/utils/name-utils.js';
import { FilterMatchMode, FilterOperator } from '@primevue/core/api';

// --- PrimeVue Components ---
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

// --- Pinia Store & Breadcrumbs ---
const gedcomStore = useGedcomStore();
const breadcrumbs = useBreadcrumbs().breadcrumbItems;

// --- Filter Logic ---
const filters = ref();

/**
 * Initializes the filters for the data table.
 */
const initFilters = () => {
    filters.value = {
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        id: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
        husband: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        wife: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        marriageLocation: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        marriageDateForFilter: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.DATE_IS }] }
    };
};

initFilters();

/**
 * Clears all active filters.
 */
const clearFilter = () => {
    initFilters();
};

// --- Data Preparation ---

/**
 * Creates a JavaScript Date object from a GEDCOM date object.
 * @param {object} gedcomDate - The GEDCOM date object.
 * @returns {Date|null} The created Date object or null.
 */
const createDateObject = (gedcomDate) => {
    if (gedcomDate && gedcomDate.timeStamp && gedcomDate.timeStamp.length >= 3) {
        return new Date(gedcomDate.timeStamp[0], gedcomDate.timeStamp[1] - 1, gedcomDate.timeStamp[2]);
    }
    return null;
};

// Computed property to get the list of families with processed data for display.
const familiesList = computed(() => {
    return gedcomStore.allFamiliesArray.value.map((family) => {
        const mariageLocation = gedcomStore.getLocationById(family.marriageLocation);
        const divorceLocation = gedcomStore.getLocationById(family.divorceLocation);

        return {
            ...family,
            husband: formatIndividualName(gedcomStore.getIndividualById(family.husband)) || 'N/A',
            wife: formatIndividualName(gedcomStore.getIndividualById(family.wife)) || 'N/A',
            marriageLocation: mariageLocation?.name || family.marriagePlace || '-',
            divorceLocation: divorceLocation?.name || family.divorcePlace || '-',
            marriageDateForFilter: createDateObject(family.marriageDate)
        };
    });
});
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />
        <DataTable
            :value="familiesList"
            v-model:filters="filters"
            filterDisplay="menu"
            :globalFilterFields="['id', 'husband', 'wife', 'marriageLocation']"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Familien"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Familien</span>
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
                <div class="text-center p-5">Keine Familien gefunden.</div>
            </template>

            <!-- Action column with a button to view details -->
            <Column style="width: 4rem" bodyClass="text-center" :exportable="false">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'family')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <!-- ID Column -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche ID..." />
                </template>
            </Column>

            <!-- Husband Column -->
            <Column field="husband" header="Ehemann" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ehemann..." />
                </template>
            </Column>

            <!-- Wife Column -->
            <Column field="wife" header="Ehefrau" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ehefrau..." />
                </template>
            </Column>

            <!-- Marriage Date Column -->
            <Column field="marriageDateForFilter" header="Hochzeitsdatum" :sortable="true" dataType="date" style="min-width: 13rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.marriageDate) }}
                </template>
                <template #filter="{ filterModel }">
                    <DatePicker v-model="filterModel.value" dateFormat="dd.mm.yy" placeholder="dd.mm.jjjj" :show-clear="true" />
                </template>
            </Column>

            <!-- Marriage Location Column -->
            <Column field="marriageLocation" header="Hochzeitsort" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ort..." />
                </template>
            </Column>
        </DataTable>
    </div>
</template>
