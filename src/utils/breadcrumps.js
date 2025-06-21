// src/utils/breadcrumbs.js
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useGedcomStore } from '@/utils/gedcom-store'; // Pfad anpassen, falls nötig

export function useBreadcrumbs() {
    const route = useRoute();
    const router = useRouter();
    const store = useGedcomStore(); // Store-Instanz hier holen

    const breadcrumbItems = computed(() => {
        const items = [];
        const currentRouteParams = route.params; // Parameter der aktuellen Route

        function addBreadcrumb(routeName, paramsForLabel = currentRouteParams) {
            if (!routeName) return;

            const routeConfig = router
                .getRoutes()
                .flatMap((r) => [r, ...(r.children || [])]) // Flache Liste aller Routen
                .find((r) => r.name === routeName);

            if (!routeConfig) return;

            // Erst Parent hinzufügen
            if (routeConfig.meta?.parentRoute) {
                // Für Parent-Routen übergeben wir aktuell keine spezifischen Parameter,
                // da diese meist statisch sind oder ihre eigenen Parameter hätten,
                // was die Logik hier komplexer machen würde. Für die meisten Fälle ist das ok.
                // Wenn ein Parent auch dynamisch sein soll, müsste man die Parameter hier ermitteln.
                addBreadcrumb(routeConfig.meta.parentRoute, {}); // Leere Params für Eltern, da deren Label meist statisch
            }

            if (routeConfig.meta?.breadcrumb) {
                const isCurrentPage = routeName === route.name;
                let labelText = routeConfig.meta.breadcrumb.label;

                // Wenn das Label eine Funktion ist, rufe sie mit den Parametern und dem Store auf
                if (typeof labelText === 'function') {
                    // Wichtig: Die Label-Funktion für die *aktuelle* Seite sollte die aktuellen Routenparameter verwenden.
                    // Für Parent-Breadcrumbs ist dies seltener, aber wenn, bräuchte man die relevanten Parameter des Parents.
                    // Für diese Implementierung verwenden wir paramsForLabel, was für die aktuelle Seite currentRouteParams ist.
                    labelText = labelText(paramsForLabel, store);
                }

                items.push({
                    label: labelText,
                    icon: routeConfig.meta.breadcrumb.icon,
                    // Für die Navigation zum Breadcrumb-Item:
                    // Wenn es die aktuelle Seite ist, kein Link.
                    // Sonst: Route mit Namen. Wenn die Zielroute Parameter erwartet (z.B. eine andere Detailseite im Pfad),
                    // müssten diese hier übergeben werden. Für typische Hierarchien (Liste -> Detail) ist { name: routeName } meist ausreichend.
                    // Die `params` hier sind für die *Navigation*, nicht für die Label-Generierung des Ziel-Breadcrumbs.
                    route: isCurrentPage ? undefined : { name: routeName }
                });
            }
        }

        addBreadcrumb(route.name, currentRouteParams); // Starte mit der aktuellen Route und ihren Parametern
        return items;
    });

    return { breadcrumbItems };
}
