// SourcesList.vue

<script setup>
import { computed } from 'vue';
import { useGedcomStore } from '@/utils/gedcom-store.js';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import AppBreadCrumb from '@/components/AppBreadCrumb.vue';
import { getFormattedDate } from '../../../utils/date-utils.js';
import router, { generateRoute } from '@/router/index.js';
import { useBreadcrumbs } from '@/utils/breadcrumps.js';

const gedcomStore = useGedcomStore();

const sourcesList = computed(() => gedcomStore.allSourcesArray).value;

const breadcrumbs = useBreadcrumbs().breadcrumbItems;

function viewSourceDetails(source) {
    console.log('Details anzeigen für Quelle:', source.id, source);
    router.push({ name: 'SourceDetail', params: { id: source.id } });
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
        <AppBreadCrumb :model="breadcrumbs" />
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

            <Column style="text-align: center; width: 1rem" bodyClass="text-center">
                <template #body="{ data }">
                    <RouterLink :to="generateRoute(data.id, 'source')" custom v-slot="{ navigate, href }">
                        <a :href="href">
                            <Button icon="pi pi-eye" class="p-button-rounded p-button-text p-button-sm" @click="navigate" v-tooltip.top="'Details anzeigen'" />
                        </a>
                    </RouterLink>
                </template>
            </Column>

            <!-- ID Spalte -->
            <Column field="id" header="ID" :sortable="true" style="min-width: 8rem; width: 10rem"></Column>

            <!-- Titel Spalte -->
            <Column field="title" header="Titel" :sortable="true" style="min-width: 20rem">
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
            <Column field="author" header="Autor" :sortable="true" style="min-width: 15rem">
                <template #body="{ data }">
                    {{ data.author || '-' }}
                </template>
            </Column>

            <!-- Publikation Spalte -->
            <Column field="publication" header="Publikation" :sortable="true" style="min-width: 15rem">
                <template #body="{ data }">
                    {{ data.publication || '-' }}
                </template>
            </Column>

            <!-- Letzte Änderung Spalte -->
            <Column field="lastChange" header="Letzte Änderung" :sortable="true" style="min-width: 12rem">
                <template #body="{ data }">
                    {{ getFormattedDate(data.lastChange) }}
                </template>
            </Column>

            <!-- Repository Spalte -->
            <Column field="repository" header="Repository" :sortable="true" style="min-width: 12rem">
                <template #body="{ data }">
                    {{ getRepositoryName(data) }}
                </template>
            </Column>

            <!-- Aktionen Spalte -->
        </DataTable>
    </div>
</template>

<style scoped>
.source-title {
    font-weight: 500;
}
</style>
