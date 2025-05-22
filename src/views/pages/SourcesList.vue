// SourcesList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';

const gedcomStore = useGedcomStore();

const sourcesList = computed(() => gedcomStore.allSourcesArray).value;

const breadcrumbModel = computed(() => {
    const items = [];

    items.push({
        route: { name: 'Home' },
        icon: 'pi pi-home'
    });
    items.push({
        label: 'Quellen'
    });

    return items;
});

function viewSourceDetails(source) {
    console.log("Details anzeigen für Quelle:", source.id, source);
}

// Hilfsfunktion zur Ermittlung des Publikationsdatums
function getFormattedDate(date) {
    if (!date) return '-';

    // Wenn date ein Array ist (lastChange kann ein Array sein)
    if (Array.isArray(date)) {
        if (date.length >= 3) {
            return `${date[2]}.${date[1]}.${date[0]}`;  // Tag.Monat.Jahr
        }
        return date.join('.');
    }

    return date;
}

// Hilfsfunktion für Repository-Link
function getRepositoryName(source) {
    if (!source.repository) return '-';

    const repository = gedcomStore.getRepositoryById(source.repository);
    return repository ? repository.name : source.repository;
}
</script>

<template>
    <div class="card">
        <AppBreadCrumb :model="breadcrumbModel" />
        <h2 class="text-xl font-semibold mb-4">Quellen</h2>

        <DataTable
            :value="sourcesList"
            :paginator="true"
            :rows="15"
            :rowsPerPageOptions="[10, 15, 25, 50, 100]"
            dataKey="id"
            :rowHover="true"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="{first} bis {last} von {totalRecords} Quellen"
            responsiveLayout="scroll"
            showGridlines
            stripedRows
            sortMode="multiple"
            removableSort
            class="p-datatable-sm"
        >
            <template #header>
                <div class="flex justify-between items-center">
                    <span class="text-lg font-medium">Quellen</span>
                </div>
            </template>

            <template #empty>
                <div class="text-center p-5">Keine Quellen gefunden.</div>
            </template>

            <!-- ID Spalte -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 10rem;"></Column>

            <!-- Titel Spalte -->
            <Column field="title" header="Titel" :sortable="true" style="min-width: 20rem;">
                <template #body="{ data }">
                    <div class="source-title">
                        {{ data.title || 'Kein Titel' }}
                    </div>
                    <div v-if="data.abbreviation" class="text-sm text-gray-500">
                        {{ data.abbreviation }}
                    </div>
                </template>
            </Column>

            <!-- Autor Spalte -->
            <Column field="author" header="Autor" :sortable="true" style="min-width: 15rem;">
                <template #body="{ data }">
                    {{ data.author || '-' }}
                </template>
            </Column>

            <!-- Publikation Spalte -->
            <Column field="publication" header="Publikation" :sortable="true" style="min-width: 15rem;">
                <template #body="{ data }">
                    {{ data.publication || '-' }}
                </template>
            </Column>

            <!-- Letzte Änderung Spalte -->
            <Column field="lastChange" header="Letzte Änderung" :sortable="true" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
            </Column>

            <!-- Repository Spalte -->
            <Column field="repository" header="Repository" :sortable="true" style="min-width: 12rem;">
                <template #body="{ data }">
                    {{ getRepositoryName(data) }}
                </template>
            </Column>

            <!-- Aktionen Spalte -->
            <Column header="Aktionen" style="width: 8rem;" bodyClass="text-center">
                <template #body="{ data }">
                    <Button
                        icon="pi pi-eye"
                        class="p-button-rounded p-button-text p-button-sm"
                        @click="viewSourceDetails(data)"
                        v-tooltip.top="'Quellendetails anzeigen'"
                    />
                </template>
            </Column>

        </DataTable>
    </div>
</template>

<style scoped>
.card {
    background: #ffffff;
    padding: 2rem;
    border-radius: 10px;
    margin-bottom: 1rem;
    box-shadow: 0 2px 1px -1px rgba(0,0,0,.2), 0 1px 1px 0 rgba(0,0,0,.14), 0 1px 3px 0 rgba(0,0,0,.12);
}

.source-title {
    font-weight: 500;
}
</style>
