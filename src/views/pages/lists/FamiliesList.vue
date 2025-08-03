<script setup>
import { computed, ref } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { generateRoute } from '@/router/index.js';
import { getFormattedDate } from '@/utils/date-utils.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import { formatIndividualName } from '@/utils/name-utils.js';
import { FilterMatchMode, FilterOperator } from '@primevue/core/api';

// --- PrimeVue Komponenten ---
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

// --- Filter Logik ---
const filters = ref();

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

const clearFilter = () => {
    initFilters();
};

// --- Datenaufbereitung ---

const createDateObject = (gedcomDate) => {
    if (gedcomDate && gedcomDate.timeStamp && gedcomDate.timeStamp.length >= 3) {
        return new Date(gedcomDate.timeStamp[0], gedcomDate.timeStamp[1] - 1, gedcomDate.timeStamp[2]);
    }
    return null;
};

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

            <Column style="width: 4rem" bodyClass="text-center" :exportable="false">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'family')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche ID..." />
                </template>
            </Column>

            <Column field="husband" header="Ehemann" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ehemann..." />
                </template>
            </Column>

            <Column field="wife" header="Ehefrau" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ehefrau..." />
                </template>
            </Column>

            <Column field="marriageDateForFilter" header="Hochzeitsdatum" :sortable="true" dataType="date" style="min-width: 13rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.marriageDate) }}
                </template>
                <template #filter="{ filterModel }">
                    <DatePicker v-model="filterModel.value" dateFormat="dd.mm.yy" placeholder="dd.mm.jjjj" :show-clear="true" />
                </template>
            </Column>

            <Column field="marriageLocation" header="Hochzeitsort" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ort..." />
                </template>
            </Column>

        </DataTable>
    </div>
</template>

<style scoped>
:deep(.p-datatable-loading-overlay) {
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
