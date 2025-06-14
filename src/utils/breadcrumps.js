// src/utils/breadcrumbs.js
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

export function useBreadcrumbs() {
    const route = useRoute();
    const router = useRouter();

    const breadcrumbItems = computed(() => {
        const items = [];

        function addBreadcrumb(routeName) {
            if (!routeName) return;

            const routeConfig = router.getRoutes()
                .flatMap(r => [r, ...(r.children || [])])
                .find(r => r.name === routeName);

            if (!routeConfig) return;

            // Erst Parent hinzufügen
            if (routeConfig.meta?.parentRoute) {
                addBreadcrumb(routeConfig.meta.parentRoute);
            }

            // Dann diese Route
            if (routeConfig.meta?.breadcrumb) {
                const isCurrentPage = routeName === route.name;

                items.push({
                    label: routeConfig.meta.breadcrumb.label,
                    icon: routeConfig.meta.breadcrumb.icon,
                    route: isCurrentPage ? undefined : { name: routeName }
                });
            }
        }

        addBreadcrumb(route.name);
        return items;
    });

    return { breadcrumbItems };
}
