// FamilyList.vue
// Erstelle diese Datei z.B. im selben Verzeichnis wie IndividualsList.vue
// oder in einem components/ Verzeichnis.

<script setup>
import { computed, onMounted } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';

import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { createSortableDate, getFormattedDate } from '@/utils/date-utils.js';
import FamilyDetail from '@/views/pages/detail/FamilyDetail.vue';
import router from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

// Pinia Store Instanz
const gedcomStore = useGedcomStore();

const familiesList = computed(() => {
    return gedcomStore.allFamiliesArray.value.map(family => {
        const mariageLocation = gedcomStore.getLocationById(family.marriageLocation);
        const divorceLocation = gedcomStore.getLocationById(family.divorceLocation);

        return {
            ...family,
            husband: formatName(gedcomStore.getIndividualById(family.husband)),
            wife: formatName(gedcomStore.getIndividualById(family.wife)),
            marriageDateSort: createSortableDate(family.marriageDate),
            marriageLocation: mariageLocation?.name || family.marriagePlace || '-',
            divorceLocation: divorceLocation?.name || family.divorcePlace || '-',
            divorceDateSort: createSortableDate(family.divorceDate),
        };
    });
});

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

/**
 * Formatiert den Namen eines Individuums.
 * Geht davon aus, dass das Individual-Objekt 'givenName' und 'surname' Eigenschaften hat,
 * oder ein 'name' Feld als String.
 */
function formatName(individual) {
    if (!individual) return 'N/A';
    if (individual.givenName || individual.surname) {
        const given = individual.givenName || '';
        const surname = (individual.surname || '').toUpperCase();
        return `${given} ${surname}`.trim() || 'Unbekannter Name';
    }
    // Fallback für das String 'name' Feld
    if (typeof individual.name === 'string') {
        return individual.name.replace(/\//g, ''); // Entferne Slashes falls vorhanden
    }
    if (typeof individual.name === 'object' && individual.name !== null) {
        const given = individual.name.given || '';
        const surname = (individual.name.surname || '').toUpperCase();
        return `${given} ${surname}`.trim() || 'Unbekannter Name';
    }
    return 'Unbekannter Name';
}

function viewFamilyDetails(family) {
    console.log("Details anzeigen für Familie:", family.id, family);
    router.push({name: "FamilyDetail", params:{id: family.id}})
}

</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbs"/>
        <h2 class="text-xl font-semibold mb-4">Familienliste</h2>
        <DataTable
            :value="familiesList"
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
                    <Button
                        icon="pi pi-refresh"
                        class="p-button-text p-button-sm"
                        v-tooltip.left="'Liste neu laden'"
                        @click="() => { console.log('Reload triggered'); }"
                    />
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Familien gefunden. Stelle sicher, dass die GEDCOM-Daten geladen sind.</div>
            </template>

            <!-- Spalten Definitionen -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 6rem; width: 8rem;"></Column>

            <Column field="husband" header="Ehemann" :sortable="true" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ data.husband }}
                </template>
            </Column>

            <Column field="wife" header="Ehefrau" :sortable="true" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ data.wife }}
                </template>
            </Column>

            <Column field="marriageDateSort" header="Hochzeitsdatum" :sortable="true" style="min-width: 10rem; width: 11rem;">
                <template #body="{ data }">
                    {{ getFormattedDate(data.marriageDate) }}
                </template>
            </Column>

            <Column field="marriageLocation" header="Hochzeitsort" :sortable="true" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ data.marriageLocation }}
                </template>
            </Column>

            <!--
            Falls man das dazu haben will

            <Column header="Kinder" style="min-width: 6rem; width: 7rem;" bodyClass="text-center">
                <template #body="{ data }">
                    {{ data.children ? data.children.length : 0 }}
                </template>
            </Column>

            <Column field="divorceDate" header="Scheidungsdatum" :sortable="true" style="min-width: 10rem; width: 11rem;">
                <template #body="{ data }">
                    {{ formatDate(data.divorceDate) }}
                </template>
            </Column>
            -->

            <!-- Optional: Spalte für Aktionen -->
            <Column header="Aktionen" style="width: 8rem;" bodyClass="text-center">
                <template #body="{ data }">
                    <Button
                        icon="pi pi-eye"
                        class="p-button-rounded p-button-text p-button-sm"
                        @click="viewFamilyDetails(data)"
                        v-tooltip.top="'Familiendetails anzeigen'"
                    />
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
