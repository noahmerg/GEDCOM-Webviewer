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

// Pinia Store Instanz
const gedcomStore = useGedcomStore();

const familiesList = computed(() => gedcomStore.allFamiliesArray).value;

const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        route: { name: 'Home' },
        icon: 'pi pi-home'
    });
    items.push({
        label: 'Familien'
    });

    return items;
});

/**
 * Formatiert den Namen eines Individuums.
 * Geht davon aus, dass das Individual-Objekt 'givenName' und 'surname' Eigenschaften hat,
 * oder ein 'name' Feld als String.
 */
function formatName(individual) {
    if (!individual) return 'N/A';
    // Bevorzuge explizite givenName/surname Felder, falls vorhanden (wie in deinem Store/JSON)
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


/**
 * Ruft ein Individuum anhand seiner ID ab und formatiert seinen Namen.
 * @param {string} individualId Die ID des Individuums.
 * @returns {string} Der formatierte Name oder 'N/A'/'Unbekannt'.
 */
function formatParticipantName(individualId) {
    if (!individualId) return '–';
    const individual = gedcomStore.getIndividualById(individualId);
    if (!individual) return `Unbekannt (ID: ${individualId})`;
    return formatName(individual);
}

/**
 * Formatiert ein Datum (vereinfacht).
 */
function formatDate(dateValue) {
    if (!dateValue) return '–';
    if (typeof dateValue === 'string') {
        try {
            // Versuche, Datumsformate wie "DD.MM.YYYY" oder "YYYY-MM-DD" zu parsen
            let parts;
            if (dateValue.includes('.')) { // DD.MM.YYYY
                parts = dateValue.split('.');
                if (parts.length === 3) {
                    const date = new Date(parts[2], parts[1] - 1, parts[0]);
                    if (!isNaN(date)) return date.toLocaleDateString();
                }
            } else if (dateValue.includes('-')) { // YYYY-MM-DD
                const date = new Date(dateValue);
                if (!isNaN(date)) return date.toLocaleDateString();
            }
        } catch (e) { /* Ignoriere Parserfehler */ }
        return dateValue; // Fallback
    }
    if (typeof dateValue === 'object' && dateValue !== null && dateValue.dateString) {
        return dateValue.dateString;
    }
    return 'Ungültiges Datum';
}

/**
 * Formatiert den Namen eines Ortes anhand seiner ID.
 * @param {string} locationId Die ID des Ortes.
 * @returns {string} Der Name des Ortes oder '–'.
 */
function formatLocationName(locationId) {
    if (!locationId) return '–';
    const location = gedcomStore.getLocationById(locationId);
    return location ? location.name : 'Unbekannter Ort';
}

function viewFamilyDetails(family) {
    console.log("Details anzeigen für Familie:", family.id, family);
}

</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbModel"/>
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

            <Column header="Ehemann" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ formatParticipantName(data.husband) }}
                </template>
            </Column>

            <Column header="Ehefrau" :sortFunction="sortWifeByName" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ formatParticipantName(data.wife) }}
                </template>
            </Column>

            <Column field="marriageDate" header="Hochzeitsdatum" :sortable="true" style="min-width: 10rem; width: 11rem;">
                <template #body="{ data }">
                    {{ formatDate(data.marriageDate) }}
                </template>
            </Column>

            <Column field="marriageLocation" header="Hochzeitsort" :sortable="true" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ formatLocationName(data.marriageLocation) }}
                </template>
            </Column>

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
.card {
    background: #ffffff;
    padding: 2rem;
    border-radius: 10px;
    margin-bottom: 1rem;
    box-shadow: 0 2px 1px -1px rgba(0,0,0,.2), 0 1px 1px 0 rgba(0,0,0,.14), 0 1px 3px 0 rgba(0,0,0,.12);
}
</style>
