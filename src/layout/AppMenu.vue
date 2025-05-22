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
            { label: 'Notizen', icon: 'pi pi-fw pi-pencil', to: '/notes' },
        ],
    },
    {
        label: 'Template',
        items: [
            {
                label: 'Components',
                icon: 'pi pi-fw pi-circle-off',
                items: [
                    { label: 'Form Layout', icon: 'pi pi-fw pi-id-card', to: '/uikit/formlayout' },
                    { label: 'Input', icon: 'pi pi-fw pi-check-square', to: '/uikit/input' },
                    { label: 'Button', icon: 'pi pi-fw pi-mobile', to: '/uikit/button', class: 'rotated-icon' },
                    { label: 'Table', icon: 'pi pi-fw pi-table', to: '/uikit/table' },
                    { label: 'List', icon: 'pi pi-fw pi-list', to: '/uikit/list' },
                    { label: 'Tree', icon: 'pi pi-fw pi-share-alt', to: '/uikit/tree' },
                    { label: 'Panel', icon: 'pi pi-fw pi-tablet', to: '/uikit/panel' },
                    { label: 'Overlay', icon: 'pi pi-fw pi-clone', to: '/uikit/overlay' },
                    { label: 'Media', icon: 'pi pi-fw pi-image', to: '/uikit/media' },
                    { label: 'Menu', icon: 'pi pi-fw pi-bars', to: '/uikit/menu' },
                    { label: 'Message', icon: 'pi pi-fw pi-comment', to: '/uikit/message' },
                    { label: 'File', icon: 'pi pi-fw pi-file', to: '/uikit/file' },
                    { label: 'Chart', icon: 'pi pi-fw pi-chart-bar', to: '/uikit/charts' },
                    { label: 'Timeline', icon: 'pi pi-fw pi-calendar', to: '/uikit/timeline' },
                    { label: 'Misc', icon: 'pi pi-fw pi-circle', to: '/uikit/misc' },
                    { label: 'Not Found', icon: 'pi pi-fw pi-exclamation-circle', to: '/pages/notfound' }
                ]
            }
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
