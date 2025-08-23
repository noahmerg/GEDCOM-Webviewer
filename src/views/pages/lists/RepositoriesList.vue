<script setup>
// This component displays a list of all repositories in a sortable and filterable table.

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
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

// --- Store & Breadcrumbs ---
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
        name: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        address: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        phoneNumber: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        email: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        sourcesCount: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.EQUALS }] },
        lastChangeForFilter: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.DATE_IS }] }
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

// Computed property to get the list of repositories with processed data for display.
const repositoriesList = computed(() => {
    const allSources = gedcomStore.allSourcesArray.value;
    return gedcomStore.allRepositoriesArray.value.map((repo) => {
        return {
            ...repo,
            sourcesCount: allSources.filter((source) => source.repository === repo.id).length,
            lastChangeForFilter: createDateObjectFromArray(repo.lastChange)
        };
    });
});

// --- Display Helper Functions ---

/**
 * Formats a multi-line address by replacing newlines with <br> tags.
 * @param {string} address - The address string.
 * @returns {string} The formatted address.
 */
function formatAddress(address) {
    if (!address) return '-';
    return address.split('\n').join('<br>');
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />
        <DataTable
            :value="repositoriesList"
            v-model:filters="filters"
            filterDisplay="menu"
            :globalFilterFields="['id', 'name', 'address', 'email', 'phoneNumber']"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Archiven"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Archive und Aufbewahrungsorte</span>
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
                <div class="text-center p-5">Keine Archive gefunden.</div>
            </template>

            <!-- Action column with a button to view details -->
            <Column style="width: 4rem" bodyClass="text-center" :exportable="false">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'repository')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <!-- ID Column -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 10rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche ID..." />
                </template>
            </Column>

            <!-- Name Column -->
            <Column field="name" header="Name" :sortable="true" style="min-width: 20rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Name..." />
                </template>
            </Column>

            <!-- Address Column -->
            <Column field="address" header="Adresse" style="min-width: 20rem" :sortable="true">
                <template #body="{ data }">
                    <div v-if="data.address" class="address" v-html="formatAddress(data.address)"></div>
                    <div v-else>-</div>
                </template>
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Adresse..." />
                </template>
            </Column>

            <!-- Phone Number Column -->
            <Column field="phoneNumber" header="Telefon" :sortable="true" style="min-width: 12rem">
                <template #body="{ data }">
                    {{ data.phoneNumber || '-' }}
                </template>
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Telefon..." />
                </template>
            </Column>

            <!-- Email Column -->
            <Column field="email" header="E-Mail" :sortable="true" style="min-width: 15rem">
                <template #body="{ data }">
                    {{ data.email || '-' }}
                </template>
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche E-Mail..." />
                </template>
            </Column>

            <!-- Sources Count Column -->
            <Column field="sourcesCount" header="Quellen" :sortable="true" dataType="numeric" style="width: 10rem">
                <template #filter="{ filterModel }">
                    <InputNumber v-model="filterModel.value" placeholder="Anzahl..." />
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
.address {
    white-space: pre-line;
    line-height: 1.3;
}
</style>
