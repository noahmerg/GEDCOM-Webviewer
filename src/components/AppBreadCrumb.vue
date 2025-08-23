<script setup>
// This component displays a breadcrumb navigation.
// It uses the PrimeVue Breadcrumb component and customizes the item rendering.

// Defines the `model` prop, which is an array of breadcrumb items.
// Each item can have a `label`, `icon`, and `route` property.
defineProps({
    model: {
        type: Array,
        required: true,
        default: () => []
    }
});
</script>

<template>
    <Breadcrumb :model="model">
        <template #item="{ item, props }">
            <!-- If the item has a `route` property, it is rendered as a router-link. -->
            <router-link v-if="item.route" v-slot="{ href, navigate, isActive }" :to="item.route" custom>
                <a :href="href" v-bind="props.action" @click="navigate" :aria-current="isActive ? 'page' : undefined">
                    <span v-if="item.icon" :class="[item.icon, 'p-menuitem-icon']" />
                    <span v-if="item.label" class="p-menuitem-text" :class="{ 'ml-2': item.icon && item.label }">{{ item.label }}</span>
                </a>
            </router-link>
            <!-- Otherwise, the item is rendered as plain text. -->
            <!-- This is used for the current page in the breadcrumb. -->
            <span v-else>
                <span v-if="item.icon" :class="[item.icon, 'p-menuitem-icon']" />
                <span v-if="item.label" class="p-menuitem-text" :class="{ 'ml-2': item.icon && item.label }">{{ item.label }}</span>
            </span>
        </template>
    </Breadcrumb>
</template>
