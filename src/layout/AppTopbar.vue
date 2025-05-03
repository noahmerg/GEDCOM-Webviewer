<script setup>
import { useLayout } from '@/layout/composables/layout';
import AppConfigurator from './AppConfigurator.vue';

const { toggleMenu, toggleDarkMode, isDarkTheme } = useLayout();
</script>

<template>
    <div class="layout-topbar">
        <!--TOPBAR LOGO AREA START-->
        <div class="layout-topbar-logo-container">
            <button class="layout-menu-button layout-topbar-action" @click="toggleMenu">
                <i class="pi pi-bars"></i>
            </button>
            <router-link to="/" class="layout-topbar-logo">
                <Image src="/images/gedcom-viewer-logo.png" alt="GEDCOM Viewer Logo" width="45" />
                <span>GEDCOM Webviewer</span>
            </router-link>
        </div>
        <!--TOPBAR LOGO AREA END-->

        <!--TOPBAR BUTTONS AREA START-->
        <div class="layout-topbar-actions">
            <!--TOPBAR APP CONFIGURATOR AREA START-->
            <div class="layout-config-menu">
                <!--DARK MODE BUTTON START-->
                <button type="button" class="layout-topbar-action" @click="toggleDarkMode">
                    <i :class="['pi', { 'pi-moon': isDarkTheme, 'pi-sun': !isDarkTheme }]"></i>
                </button>
                <!--DARK MODE BUTTON END-->
                <!--APPCONFIGURATOR BUTTON (DROPDOWN) START-->
                <div class="relative">
                    <button
                        v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-scalein', leaveToClass: 'hidden', leaveActiveClass: 'animate-fadeout', hideOnOutsideClick: true }"
                        type="button"
                        class="layout-topbar-action layout-topbar-action-highlight"
                    >
                        <i class="pi pi-palette"></i>
                    </button>
                    <AppConfigurator />
                </div>
                <!--APPCONFIGURATOR BUTTON END-->
            </div>
        </div>
        <!--TOPBAR BUTTONS AREA END-->
    </div>
</template>
