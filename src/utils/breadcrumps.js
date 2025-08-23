// This file contains the `useBreadcrumbs` composable, which generates breadcrumb items based on the current route.

import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useGedcomStore } from '@/utils/gedcom-store';

export function useBreadcrumbs() {
    const route = useRoute();
    const router = useRouter();
    const store = useGedcomStore();

    const breadcrumbItems = computed(() => {
        const items = [];
        const currentRouteParams = route.params;

        /**
         * Recursively adds breadcrumb items to the `items` array.
         * It starts with the given route and traverses up to its parent routes.
         * @param {string} routeName - The name of the route to add.
         * @param {object} paramsForLabel - The parameters to use for generating the label of the breadcrumb item.
         */
        function addBreadcrumb(routeName, paramsForLabel = currentRouteParams) {
            if (!routeName) return;

            const routeConfig = router
                .getRoutes()
                .flatMap((r) => [r, ...(r.children || [])]) // Flatten the routes array to include children
                .find((r) => r.name === routeName);

            if (!routeConfig) return;

            // First, add the parent route recursively.
            if (routeConfig.meta?.parentRoute) {
                addBreadcrumb(routeConfig.meta.parentRoute, {});
            }

            if (routeConfig.meta?.breadcrumb) {
                const isCurrentPage = routeName === route.name;
                let labelText = routeConfig.meta.breadcrumb.label;

                // If the label is a function, call it with the route parameters and the store.
                // This is used for dynamic breadcrumbs, e.g., showing the name of the current entity.
                if (typeof labelText === 'function') {
                    labelText = labelText(paramsForLabel, store);
                }

                items.push({
                    label: labelText,
                    icon: routeConfig.meta.breadcrumb.icon,
                    // The `route` property is used for navigation.
                    // It is undefined for the current page to prevent navigation.
                    route: isCurrentPage ? undefined : { name: routeName }
                });
            }
        }

        // Start the process with the current route.
        addBreadcrumb(route.name, currentRouteParams);
        return items;
    });

    return { breadcrumbItems };
}
