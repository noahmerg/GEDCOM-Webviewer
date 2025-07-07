<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import {Select} from 'primevue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import router, { generateRoute } from '@/router/index.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { createSortableDate, getFormattedDate } from '@/utils/date-utils.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

const gedcomStore = useGedcomStore();

const individualsList = computed(() => {
    return gedcomStore.allIndividualsArray.value.map((individual) => {
        const birthLocation = gedcomStore.getLocationById(individual.birthLocation);
        const deathLocation = gedcomStore.getLocationById(individual.deathLocation);

        return {
            ...individual,
            birthDateSort: createSortableDate(individual.birthDate),
            deathDateSort: createSortableDate(individual.deathDate),
            lastChangeSort: createSortableDate(individual.lastChange),
            formattedName: formatName(individual),
            birthLocation: birthLocation?.name || individual.birthPlace || '-',
            deathLocation: deathLocation?.name || individual.deathPlace || '-'
        };
    });
});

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

const tableHeader = computed(() => {
    if (!selectedIndividual.value) {
        return 'Bitte eine Person auswählen';
    }
    const modeLabel = viewModeOptions.value.find(opt => opt.value === selectedMode.value)?.label || '';
    return `${modeLabel} für:`;
});

function formatName(individual) {
    if (!individual || !individual.name) return 'N/A';
    if (typeof individual.name === 'string') {
        return individual.name.replace(/\//g, '');
    }
    if (typeof individual.name === 'object' && individual.name !== null) {
        const given = individual.name.given || '';
        const surname = (individual.name.surname || '').toUpperCase();
        return `${given} ${surname}`.trim();
    }
    return 'Unbekannter Name';
}

function viewIndividualDetails(individual) {
    console.log('[IndividualList] Details anzeigen für:', individual.id, individual);
    router.push({ name: 'IndividualDetail', params: { id: individual.id } });
}

onMounted(() => {
    console.log('[IndividualList] Individuals List:', individualsList.value);
});

watch(selectedLineageEntryDataTable, (newSelection) => {
    if (newSelection && newSelection.individual.id !== selectedIndividual.value?.id) {
        selectedIndividual.value = newSelection.individual;
    }
});


watch(selectedIndividual, (newIndividual) => {
    if (!newIndividual) {
        selectedLineageEntryDataTable.value = null;
        return;
    }

    const correspondingEntry = lineageList.value.find(
        (entry) => entry.individual.id === newIndividual.id
    );

    if (selectedIndividual.value?.individual?.id !== newIndividual.id) {
        selectedLineageEntryDataTable.value = correspondingEntry || null;
    }

    console.log("selectedIndividual", selectedIndividual.value);
});

function romanize (num) {
    if (isNaN(num))
        return NaN;
    let digits = String(+num).split(''),
        key = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM',
            '', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC',
            '', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'],
        roman = '',
        i = 3;
    while (i--)
        roman = (key[+digits.pop() + (i * 10)] || "") + roman;
    return Array(+digits.join("") + 1).join("M") + roman;
}

</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs" />
        <DataTable
            :value="individualsList"
            :paginator="true"
            v-model:selection="selectedIndividual"
            selection-mode="single"
            :rows="10"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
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
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Individuen gefunden.</div>
            </template>

            <Column style="text-align: center; width: 1rem" bodyClass="text-center">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'individual')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <Column field="id" header="ID" :sortable="true" style="min-width: 4rem; width: 4rem"></Column>

            <Column field="formattedName" header="Name" :sortable="true" style="min-width: 15rem">
                <template #body="{ data }">
                    {{data.formattedName}}
                </template>
            </Column>

            <!-- Sortierung über timeStamp, Anzeige über formattedDate -->
            <Column field="birthDateSort" header="Geburtsdatum" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.birthDate) }}
                </template>
            </Column>

            <Column field="birthLocation" header="Geburtsort" :sortable="true" style="min-width: 10rem; width: 12rem">
                <template #body="{ data }">
                    {{ data.birthLocation }}
                </template>
            </Column>

            <Column field="deathDateSort" header="Todesdatum" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.deathDate) }}
                </template>
            </Column>

            <Column field="deathLocation" header="Todesort" :sortable="true" style="min-width: 10rem; width: 12rem">
                <template #body="{ data }">
                    {{ data.deathLocation || data.deathPlace }}
                </template>
            </Column>

            <Column field="lastChangeSort" header="Letzte Änderung" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
            </Column>
        </DataTable>

        <Divider type="dotted"></Divider>

        <DataTable
            :value="lineageList"
            v-model:selection="selectedLineageEntryDataTable"
            dataKey="kekuleOrNumber"
            :rowHover="true"
            showGridlines
            stripedRows
            class="p-datatable-sm"
            selection-mode="single"
            :paginator="true"
            :rows="10"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Individuen"
        >
            <template #header>
                <div class="mb-2">
                    <span class="text-lg font-medium">Linien/Nachkommen/Vorfahren-Ansicht</span>
                </div>
                <div class="flex justify-start items-center gap-2">
                    <span class="text-lg font-light">{{ tableHeader }}</span>
                    <Select
                        v-model="selectedIndividual"
                        :options="individualsList"
                        optionLabel="formattedName"
                        placeholder="Person auswählen"
                        show-clear
                        :filter="true"
                        data-key="id"
                    />
                    <SelectButton
                        v-model="selectedMode"
                        :options="viewModeOptions"
                        optionLabel="label"
                        optionValue="value"
                        :disabled="!selectedIndividual"
                        :allow-empty="false"
                    />
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">
                    Bitte wählen Sie oben eine Person und einen Anzeigemodus aus.
                </div>
            </template>

            <Column style="text-align: center; width: 1rem" bodyClass="text-center">
                <template #body="{ data }">
                    <Button
                        icon="pi pi-eye"
                        class="p-button-rounded p-button-text p-button-sm mr-2"
                        @click="viewIndividualDetails(data.individual)"
                        v-tooltip.top="'Details anzeigen'"
                    />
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

<style scoped>
:deep(.p-tag) {
    font-size: 0.8rem;
    padding: 0.2rem 0.4rem;
}

:deep(.p-datatable-loading-overlay) {
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
