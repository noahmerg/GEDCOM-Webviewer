<script setup>
import { ref } from 'vue';

import AppMenuItem from './AppMenuItem.vue';

/**
 * Model defines the complete layput of the Menu/Sidebar. Further changes should only be made in the model here.
 */
const model = ref([
    {
        items: [
            { label: 'Startseite', icon: 'pi pi-fw pi-home', to: '/' },
            { label: 'Individuen', icon: 'pi pi-fw pi-user', to: '/individuals' }, // "Personen" wäre auch gut
            { label: 'Familien', icon: 'pi pi-fw pi-users', to: '/families' },
            { label: 'Orte', icon: 'pi pi-fw pi-map-marker', to: '/locations' }, // "Ortschaften" oder "Standorte" ginge auch
            { label: 'Medien', icon: 'pi pi-fw pi-image', to: '/media' },
            { label: 'Berufe', icon: 'pi pi-fw pi-briefcase', to: '/occupations' },
            { label: 'Quellen', icon: 'pi pi-fw pi-book', to: '/sources' },
            { label: 'Archive', icon: 'pi pi-fw pi-address-book', to: '/repositories' }, // "Aufbewahrungsorte" ist sperriger, "Archive" ist gängig
            { label: 'Notizen', icon: 'pi pi-fw pi-pencil', to: '/notes' }
        ]
    }
]);
</script>

<template>
    <ul class="layout-menu">
        <template v-for="(item, i) in model" :key="item">
            <app-menu-item v-if="!item.separator" :item="item" :index="i"></app-menu-item>
            <li v-if="item.separator" class="menu-separator"></li>
        </template>
    </ul>
</template>

<style lang="scss" scoped></style>
