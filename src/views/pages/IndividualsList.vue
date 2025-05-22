<script setup>
import { computed, onMounted } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js'; // Passe den Pfad an!

import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import Button from 'primevue/button';
import router from '@/router/index.js';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

// Pinia Store Instanz
const gedcomStore = useGedcomStore();

const individualsList = computed(() => gedcomStore.allIndividualsArray).value;

const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        route: { name: 'Home' },
        icon: 'pi pi-home'
    });
    items.push({
        label: 'Individuen'
    });

    return items;
});

/**
 * Formatiert den Namen eines Individuums.
 * Geht davon aus, dass 'name' ein String oder ein Objekt { given: '...', surname: '...' } sein kann.
 * Passt dies an die tatsächliche Struktur deines 'name'-Feldes an.
 */
function formatName(individual) {
    if (!individual || !individual.name) return 'N/A';
    if (typeof individual.name === 'string') {
        return individual.name.replace(/\//g, ''); // Entferne Slashes falls vorhanden
    }
    if (typeof individual.name === 'object' && individual.name !== null) {
        const given = individual.name.given || '';
        const surname = (individual.name.surname || '').toUpperCase(); // Nachname oft groß
        return `${given} ${surname}`.trim();
    }
    return 'Unbekannter Name';
}

/**
 * Formatiert ein Datum (vereinfacht).
 * Geht davon aus, dass das Datum als String (z.B. "YYYY-MM-DD" oder komplexer GEDCOM-Datumsstring)
 * oder als Objekt mit einer 'dateString'-Eigenschaft vorliegt.
 * Passt dies an die tatsächliche Struktur deiner Datumsfelder an.
 */
function formatDate(dateValue) {
    if (!dateValue) return '–'; // Oder leerer String ''
    if (typeof dateValue === 'string') {
        try {
            const date = new Date(dateValue);
            if (!isNaN(date)) {
                return date.toLocaleDateString(); // Lokales Format
            }
        } catch (e) {
            /* Ignoriere Parserfehler */
        }
        return dateValue; // Fallback: Gib den String so zurück, wie er ist
    }
    if (typeof dateValue === 'object' && dateValue !== null && dateValue.dateString) {
        return dateValue.dateString; // Wenn es eine dateString Eigenschaft gibt
    }
    return 'Ungültiges Datum';
}

/**
 * Gibt die Severity für das Geschlecht-Tag zurück, basierend auf `isMale`.
 * @param {object} individual Das Individual-Objekt.
 * @returns {string} PrimeVue Severity ('info', 'danger', 'secondary').
 */
function getSexSeverity(individual) {
    // Prüfen, ob das Objekt und die Eigenschaft existieren und ein Boolean sind
    if (individual && typeof individual.isMale === 'boolean') {
        return individual.isMale ? 'info' : 'danger'; // Männlich: info, Weiblich: danger
    }
    return 'secondary'; // Unbekannt oder ungültige Daten
}

/**
 * Gibt den Text für das Geschlecht-Tag zurück, basierend auf `isMale`.
 * @param {object} individual Das Individual-Objekt.
 * @returns {string} Anzuzeigender Text ('Männlich', 'Weiblich', 'Unbekannt').
 */
function getSexText(individual) {
    if (individual && typeof individual.isMale === 'boolean') {
        return individual.isMale ? 'Männlich' : 'Weiblich';
    }
    return 'Unbekannt'; // Fallback
}

function viewIndividualDetails(individual) {
    console.log('Details anzeigen für:', individual.id, individual);
    router.push({ name: 'IndividualDetail', params: { id: individual.id } });
}

onMounted(() => {
    console.log(gedcomStore.getFactsForIndividual('I1'));
});
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbModel"/>
        <h2 class="text-xl font-semibold mb-4">Individuenliste</h2>
        <DataTable
            :value="individualsList"
            :paginator="true"
            :rows="15"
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

            <!-- Spalten Definitionen -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 4rem; width: 4rem"></Column>

            <Column field="name" header="Name" :sortable="true" style="min-width: 15rem">
                <template #body="{ data }">
                    {{ formatName(data) }}
                </template>
                <!-- Optional: Filter für Name -->
                <!--
                <template #filter="{filterModel,filterCallback}">
                    <InputText type="text" v-model="filterModel.value" @keydown.enter="filterCallback()" placeholder="Suche nach Name"/>
                </template>
                -->
            </Column>

            <!--auskommentiert weil es so nicht im GEDCOM-Editor vorzufinden ist-->
            <!--<Column field="isMale" header="Geschlecht" :sortable="true" style="min-width: 8rem; width: 10rem">
                <template #body="{ data }">
                    <Tag :value="getSexText(data)" :severity="getSexSeverity(data)" rounded></Tag>
                </template>
            </Column>-->

            <Column field="birthDate" header="Geburtsdatum" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    {{ formatDate(data.birthDate) }}
                </template>
                <!-- Optional: Datumsfilter -->
            </Column>

            <Column field="birthPlace" header="Geburtsort" :sortable="true" style="min-width: 10rem; width: 12rem">
                <template #body="{ data }">
                    {{ gedcomStore.getLocationById(data.birthLocation)?.name || '-' }}
                </template>
                <!-- Optional: Datumsfilter -->
            </Column>

            <Column field="deathDate" header="Todesdatum" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    <!-- Annahme: deathDate ist direkt verfügbar ODER in einem death-Objekt -->
                    {{ formatDate(data.deathDate || data.death?.dateString) }}
                </template>
                <!-- Optional: Datumsfilter -->
            </Column>

            <Column field="deathPlace" header="Todesort" :sortable="true" style="min-width: 10rem; width: 12rem">
                <template #body="{ data }">
                    {{ gedcomStore.getLocationById(data.deathLocation)?.name || '-' }}
                </template>
                <!-- Optional: Datumsfilter -->
            </Column>

            <Column field="lastChanged" header="Letzte Änderung" :sortable="true" style="min-width: 4rem; width: 4rem">
                <template #body="{ data }">
                    <!-- Annahme: deathDate ist direkt verfügbar ODER in einem death-Objekt -->
                    {{ formatDate(data.lastChange) }}
                </template>
                <!-- Optional: Datumsfilter -->
            </Column>

            <!-- Optional: Spalte für Aktionen -->
            <Column header="Aktionen" style="width: 4rem" bodyClass="text-center">
                <template #body="{ data }">
                    <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="viewIndividualDetails(data)" v-tooltip.top="'Details anzeigen'" />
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
