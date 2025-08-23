<script setup>
// This component displays a list of all individuals and a detailed lineage view.
// It features two data tables: one for the main list of individuals and another for displaying lineage information.

import { computed, onMounted, ref, watch } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import { FilterMatchMode, FilterOperator } from '@primevue/core/api';
import { getFormattedDate } from '@/utils/date-utils.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';
import router, { generateRoute } from '@/router/index.js';

// --- PrimeVue Components ---
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import Divider from 'primevue/divider';
import Select from 'primevue/select';
import SelectButton from 'primevue/selectbutton';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

const gedcomStore = useGedcomStore();

// --- Filter Logic for the main individuals table ---
const filters = ref();

/**
 * Initializes the filters for the data table.
 */
const initFilters = () => {
    filters.value = {
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        id: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.STARTS_WITH }] },
        formattedName: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        birthLocation: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        deathLocation: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.CONTAINS }] },
        birthDateForFilter: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.DATE_IS }] },
        deathDateForFilter: { operator: FilterOperator.AND, constraints: [{ value: null, matchMode: FilterMatchMode.DATE_IS }] },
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

// Computed property to get the list of individuals with processed data for display.
const individualsList = computed(() => {
    return gedcomStore.allIndividualsArray.value.map((individual) => {
        const birthLocation = gedcomStore.getLocationById(individual.birthLocation);
        const deathLocation = gedcomStore.getLocationById(individual.deathLocation);

        return {
            ...individual,
            birthDateForFilter: createDateObject(individual.birthDate),
            deathDateForFilter: createDateObject(individual.deathDate),
            lastChangeForFilter: createDateObjectFromArray(individual.lastChange),
            formattedName: formatName(individual),
            birthLocation: birthLocation?.name || individual.birthPlace || '-',
            deathLocation: deathLocation?.name || individual.deathPlace || '-'
        };
    });
});

// --- Lineage View Logic ---
const breadcrumbs = useBreadcrumbs().breadcrumbItems;
const selectedIndividual = ref(null);
const selectedLineageEntryDataTable = ref(null);
const viewModeOptions = ref([
    { label: 'Namenslinie', value: 'nameLine' },
    { label: 'Männliche Linie', value: 'maleLine' },
    { label: 'Vorfahren', value: 'ancestors' },
    { label: 'Nachkommen', value: 'descendants' }
]);
const selectedMode = ref('nameLine');

// Computed property to get the lineage list based on the selected individual and mode.
const lineageList = computed(() => {
    if (!selectedIndividual.value || !selectedMode.value) {
        return [];
    }
    const id = selectedIndividual.value.id;
    switch (selectedMode.value) {
        case 'nameLine':
            return gedcomStore.getNameLineOfIndividual(id);
        case 'maleLine':
            return gedcomStore.getMaleLineOfIndividual(id);
        case 'ancestors':
            return gedcomStore.getAncestorsListOfIndividual(id);
        case 'descendants':
            return gedcomStore.getDescendantsListOfIndividual(id);
        default:
            return [];
    }
});

// Computed property for the header of the lineage table.
const tableHeader = computed(() => {
    if (!selectedIndividual.value) {
        return 'Bitte eine Person auswählen';
    }
    const modeLabel = viewModeOptions.value.find((opt) => opt.value === selectedMode.value)?.label || '';
    return `${modeLabel} für:`;
});

/**
 * Formats the name of an individual.
 * @param {object} individual - The individual object.
 * @returns {string} The formatted name.
 */
function formatName(individual) {
    if (!individual || !individual.name) return 'N/A';
    if (typeof individual.name === 'string') {
        return individual.name.replace(/\//g, '');
    }
    if (typeof individual.name === 'object') {
        const given = individual.name.given || '';
        const surname = (individual.name.surname || '').toUpperCase();
        return `${given} ${surname}`.trim();
    }
    return 'Unbekannter Name';
}

/**
 * Navigates to the detail page of an individual.
 * @param {object} individual - The individual object.
 */
function viewIndividualDetails(individual) {
    router.push({ name: 'IndividualDetail', params: { id: individual.id } });
}

onMounted(() => {
    console.log('[IndividualList] Individuals List ready.');
});

// Watcher to synchronize the selection from the lineage table to the main table.
watch(selectedLineageEntryDataTable, (newSelection) => {
    if (newSelection && newSelection.individual.id !== selectedIndividual.value?.id) {
        selectedIndividual.value = newSelection.individual;
    }
});

// Watcher to synchronize the selection from the main table to the lineage table.
watch(selectedIndividual, (newIndividual) => {
    if (!newIndividual) {
        selectedLineageEntryDataTable.value = null;
        return;
    }
    const correspondingEntry = lineageList.value.find((entry) => entry.individual.id === newIndividual.id);
    if (selectedIndividual.value?.individual?.id !== newIndividual.id) {
        selectedLineageEntryDataTable.value = correspondingEntry || null;
    }
});

/**
 * Converts a number to a Roman numeral.
 * @param {number} num - The number to convert.
 * @returns {string|NaN} The Roman numeral or NaN.
 */
function romanize(num) {
    if (isNaN(num)) return NaN;
    let digits = String(+num).split(''),
        key = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM', '', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC', '', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'],
        roman = '',
        i = 3;
    while (i--) roman = (key[+digits.pop() + i * 10] || '') + roman;
    return Array(+digits.join('') + 1).join('M') + roman;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />

        <!-- Main individuals data table -->
        <DataTable
            :value="individualsList"
            v-model:filters="filters"
            v-model:selection="selectedIndividual"
            selection-mode="single"
            dataKey="id"
            filterDisplay="menu"
            :globalFilterFields="['id', 'formattedName', 'birthLocation', 'deathLocation']"
            :paginator="true"
            :rows="10"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Individuen"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Personen</span>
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
                <div class="text-center p-5">Keine Individuen gefunden oder Filter liefert keine Ergebnisse.</div>
            </template>

            <Column style="width: 4rem" bodyClass="text-center" :exportable="false">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'individual')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <Column field="id" header="ID" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche ID..." />
                </template>
            </Column>

            <Column field="formattedName" header="Name" :sortable="true" style="min-width: 15rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Name..." />
                </template>
            </Column>

            <Column field="birthDateForFilter" header="Geburtsdatum" :sortable="true" dataType="date" style="min-width: 13rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.birthDate) }}
                </template>
                <template #filter="{ filterModel }">
                    <DatePicker v-model="filterModel.value" dateFormat="dd.mm.yy" placeholder="dd.mm.jjjj" :show-clear="true" />
                </template>
            </Column>

            <Column field="birthLocation" header="Geburtsort" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ort..." />
                </template>
            </Column>

            <Column field="deathDateForFilter" header="Todesdatum" :sortable="true" dataType="date" style="min-width: 13rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.deathDate) }}
                </template>
                <template #filter="{ filterModel }">
                    <DatePicker v-model="filterModel.value" dateFormat="dd.mm.yy" placeholder="dd.mm.jjjj" :show-clear="true" />
                </template>
            </Column>

            <Column field="deathLocation" header="Todesort" :sortable="true" style="min-width: 12rem">
                <template #filter="{ filterModel }">
                    <InputText v-model="filterModel.value" type="text" placeholder="Suche Ort..." />
                </template>
            </Column>

            <Column field="lastChangeForFilter" header="Letzte Änderung" :sortable="true" dataType="date" style="min-width: 13rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
                <template #filter="{ filterModel }">
                    <DatePicker v-model="filterModel.value" dateFormat="dd.mm.yy" placeholder="dd.mm.jjjj" :show-clear="true" />
                </template>
            </Column>
        </DataTable>

        <Divider type="dotted" />

        <!-- Lineage data table -->
        <DataTable
            :value="lineageList"
            v-model:selection="selectedLineageEntryDataTable"
            dataKey="kekuleOrNumber"
            selection-mode="single"
            :paginator="true"
            :rows="10"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Individuen"
            :rowHover="true"
            showGridlines
            stripedRows
            class="p-datatable-sm"
        >
            <template #header>
                <div class="mb-2">
                    <span class="text-lg font-medium">Linien/Nachkommen/Vorfahren-Ansicht</span>
                </div>
                <div class="flex justify-start items-center gap-2">
                    <span class="text-lg font-light">{{ tableHeader }}</span>
                    <Select v-model="selectedIndividual" :options="individualsList" optionLabel="formattedName" placeholder="Person auswählen" show-clear :filter="true" data-key="id" />
                    <SelectButton v-model="selectedMode" :options="viewModeOptions" optionLabel="label" optionValue="value" :disabled="!selectedIndividual" :allow-empty="false" />
                </div>
            </template>
            <template #empty>
                <div class="text-center p-5">Bitte wählen Sie oben eine Person und einen Anzeigemodus aus.</div>
            </template>
            <Column style="width: 4rem" bodyClass="text-center" :exportable="false">
                <template #body="{ data }">
                    <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm mr-2" @click="viewIndividualDetails(data.individual)" v-tooltip.top="'Details anzeigen'" />
                </template>
            </Column>
            <Column field="generation" header="Gen." style="width: 4rem">
                <template #body="{ data }">
                    {{ romanize(data.generation) }}
                </template>
            </Column>
            <Column field="kekuleOrNumber" header="Kekule / Nr." style="width: 8rem"></Column>
            <Column header="Name" style="min-width: 15rem">
                <template #body="{ data }">
                    {{ formatName(data.individual) }}
                </template>
            </Column>
            <Column header="B" style="width: 5rem" bodyClass="text-center">
                <template #body="{ data }">
                    <span v-if="data.individual?.birthDate?.timeStamp">{{ data.individual.birthDate.timeStamp[0] }}</span>
                </template>
            </Column>
            <Column header="M" style="width: 5rem" bodyClass="text-center">
                <template #body="{ data }">
                    <span v-if="data.familyContext?.marriageDate?.timeStamp">{{ data.familyContext.marriageDate.timeStamp[0] }}</span>
                </template>
            </Column>
            <Column header="D" style="width: 5rem" bodyClass="text-center">
                <template #body="{ data }">
                    <span v-if="data.individual?.deathDate?.timeStamp">{{ data.individual.deathDate.timeStamp[0] }}</span>
                </template>
            </Column>
        </DataTable>
    </div>
</template>
