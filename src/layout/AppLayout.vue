<script setup>
import { useLayout } from '@/layout/composables/layout';
import { computed, ref, watch } from 'vue';
import AppFooter from './AppFooter.vue';
import AppSidebar from './AppSidebar.vue';
import AppTopbar from './AppTopbar.vue';

const { layoutConfig, layoutState, isSidebarActive } = useLayout();

/**
 * Used to see whether there's a event listener and saves event handler function
 */
const outsideClickListener = ref(null);

/**
 * Used to determine whether sidebar is active or not
 * If sidebar is active, event listener is added to listen, whether user clicks outside and if so, layout gets hidden
 */
watch(isSidebarActive, (newVal) => {
    if (newVal) {
        bindOutsideClickListener();
    } else {
        unbindOutsideClickListener();
    }
});

/**
 * Used to determine currently set layout type in ./composables/layout.js
 */
const containerClass = computed(() => {
    return {
        'layout-overlay': layoutConfig.menuMode === 'overlay',
        'layout-static': layoutConfig.menuMode === 'static',
        'layout-static-inactive': layoutState.staticMenuDesktopInactive && layoutConfig.menuMode === 'static',
        'layout-overlay-active': layoutState.overlayMenuActive,
        'layout-mobile-active': layoutState.staticMenuMobileActive
    };
});

/**
 * If sidebar OVERLAY is active, event listener is added to listen, whether user clicks outside and if so, layout gets hidden
 */
function bindOutsideClickListener() {
    if (!outsideClickListener.value) {
        //Event handler function
        outsideClickListener.value = (event) => {
            if (isOutsideClicked(event)) {
                layoutState.overlayMenuActive = false;
                layoutState.staticMenuMobileActive = false;
                layoutState.menuHoverActive = false;
            }
        };
        document.addEventListener('click', outsideClickListener.value);
    }
}
/**
 * If user clicked outside of sidebar overlay, eventlistener gets unbinded
 */
function unbindOutsideClickListener() {
    if (outsideClickListener.value) {
        document.removeEventListener('click', outsideClickListener);
        outsideClickListener.value = null;
    }
}

/**
 * Checks whether a click occurred outside the sidebar
 * @param event
 * @returns {boolean}
 */
function isOutsideClicked(event) {
    const sidebarEl = document.querySelector('.layout-sidebar');
    const topbarEl = document.querySelector('.layout-menu-button');

    return !(sidebarEl.isSameNode(event.target) || sidebarEl.contains(event.target) || topbarEl.isSameNode(event.target) || topbarEl.contains(event.target));
}
</script>

<!--Grundlegende Struktur der Anwendung-->
<template>
    <!--layout wrapper ist äußerster Container und bindet die dynamisch berechneten CSS-Klassen-->
    <div class="layout-wrapper" :class="containerClass">
        <app-topbar></app-topbar>
        <app-sidebar></app-sidebar>
        <div class="layout-main-container">
            <div class="layout-main">
                <!--Hier werdend die eigentlichen Seitenkomponenten basierend auf der URL angezeigt-->
                <router-view></router-view>
            </div>
            <app-footer></app-footer>
        </div>
        <!--Dunkelt den Hintegrund in der mobilen Anwendung ab, wenn die Sidebar geöffnet ist-->
        <!--992px oder breiter ist layout-mask display: none, 991px oder schmaler wirds abgedunkelt-->
        <div class="layout-mask animate-fadein"></div>
    </div>
    <Toast />
</template>
