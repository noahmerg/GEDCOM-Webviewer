<script setup>
// This component provides a floating configuration button.
// It allows the user to toggle dark mode and open the app configurator.

import AppConfigurator from '@/layout/AppConfigurator.vue';
import { useLayout } from '@/layout/composables/layout';

// Use the layout composable to get dark mode state and toggle function.
const { toggleDarkMode, isDarkTheme } = useLayout();
</script>

<template>
    <!-- The floating container is fixed to the top right of the screen. -->
    <div class="fixed flex gap-4 top-8 right-8">
        <!-- The dark mode toggle button. -->
        <Button type="button" @click="toggleDarkMode" rounded :icon="isDarkTheme ? 'pi pi-moon' : 'pi pi-sun'" severity="secondary" />
        <div class="relative">
            <!-- The button to open the AppConfigurator. -->
            <!-- It uses the v-styleclass directive to show/hide the configurator with an animation. -->
            <Button
                icon="pi pi-palette"
                v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-scalein', leaveToClass: 'hidden', leaveActiveClass: 'animate-fadeout', hideOnOutsideClick: true }"
                type="button"
                rounded
            />
            <!-- The AppConfigurator component, which is shown/hidden by the button above. -->
            <AppConfigurator />
        </div>
    </div>
</template>
