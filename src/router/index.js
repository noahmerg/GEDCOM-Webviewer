// Es wird die Hauptlayout-Komponente importiert
import AppLayout from '@/layout/AppLayout.vue';
// und die Router-Funktionen aus Vue Router
import { createRouter, createWebHistory } from 'vue-router';
import { formatIndividualName } from '@/utils/name-utils.js';

const router = createRouter({
    // nutzt den HTML5-History-Modus, um die URL sauber zu halten ohne Hash
    history: createWebHistory(),

    // die Anwendung hat eine hierarchische Struktur mit verschachtelten Routen
    // Hauptteil der App verwendet das AppLayout
    // spezielle Seiten wie Login haben kein gemeinsames Layout
    routes: [
        {
            // Hauptroute mit verschachtelten Kindern
            path: '/',
            component: AppLayout,
            children: [
                {
                    path: '/',
                    name: 'Home',
                    component: () => import('@/views/pages/Home.vue'),
                    meta: {
                        breadcrumb: { icon: 'pi pi-home' }
                    }
                },
                {
                    path: '/individuals',
                    name: 'IndividualsList',
                    component: () => import('@/views/pages/lists/IndividualsList.vue'),
                    meta: {
                        breadcrumb: { label: 'Individuen' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/individuals/:id',
                    name: 'IndividualDetail',
                    component: () => import('@/views/pages/detail/IndividualDetail.vue'),
                    meta: {
                        breadcrumb: {
                            // Label ist jetzt eine Funktion
                            label: (params, store) => {
                                const individual = store.getIndividualById(params.id);
                                return formatIndividualName(individual);
                            }
                        },
                        parentRoute: 'IndividualsList'
                    }
                },
                {
                    path: '/families',
                    name: 'Families',
                    component: () => import('@/views/pages/lists/FamiliesList.vue'),
                    meta: {
                        breadcrumb: { label: 'Familien' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/families/:id',
                    name: 'FamilyDetail',
                    component: () => import('@/views/pages/detail/FamilyDetail.vue'),
                    meta: {
                        breadcrumb: {
                            label: (params, store) => {
                                const family = store.getFamilyById(params.id);
                                return family.name;
                            }
                        },
                        parentRoute: 'Families'
                    }
                },
                {
                    path: '/locations',
                    name: 'Locations',
                    component: () => import('@/views/pages/lists/LocationsList.vue'),
                    meta: {
                        breadcrumb: { label: 'Orte' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/locations/:id',
                    name: 'LocationDetail',
                    component: () => import('@/views/pages/detail/LocationDetail.vue'),
                    meta: {
                        breadcrumb: {
                            label: (params, store) => {
                                const location = store.getLocationById(params.id);
                                return location?.name || location?.id || 'Ort Details';
                            }
                        },
                        parentRoute: 'Locations'
                    }
                },
                {
                    path: '/occupations',
                    name: 'Occupations',
                    component: () => import('@/views/pages/lists/OccupationsList.vue'),
                    meta: {
                        breadcrumb: { label: 'Berufe' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/occupations/:id',
                    name: 'OccupationDetail',
                    component: () => import('@/views/pages/detail/OccupationDetail.vue'),
                    meta: {
                        breadcrumb: {
                            label: (params, store) => {
                                const occupation = store.getOccupationById(params.id);
                                return occupation?.name || occupation?.id || 'Beruf Details';
                            }
                        },
                        parentRoute: 'Occupations'
                    }
                },
                {
                    path: '/media',
                    name: 'Media',
                    component: () => import('@/views/pages/lists/MediaList.vue'),
                    meta: {
                        breadcrumb: { label: 'Medien' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/media/:id',
                    name: 'MediaDetail',
                    component: () => import('@/views/pages/detail/MediaDetail.vue'),
                    meta: {
                        breadcrumb: {
                            label: (params, store) => {
                                const media = store.getMediaById(params.id);
                                return media?.title || media?.fileName || media?.id || 'Medien Details';
                            }
                        },
                        parentRoute: 'Media'
                    }
                },
                {
                    path: '/sources',
                    name: 'Sources',
                    component: () => import('@/views/pages/lists/SourcesList.vue'),
                    meta: {
                        breadcrumb: { label: 'Quellen' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/sources/:id',
                    name: 'SourceDetail',
                    component: () => import('@/views/pages/detail/SourceDetail.vue'),
                    meta: {
                        breadcrumb: {
                            label: (params, store) => {
                                const source = store.getSourceById(params.id);
                                return source?.title || source?.id || 'Quellen Details';
                            }
                        },
                        parentRoute: 'Sources'
                    }
                },
                {
                    path: '/repositories',
                    name: 'Repositories',
                    component: () => import('@/views/pages/lists/RepositoriesList.vue'),
                    meta: {
                        breadcrumb: { label: 'Repositorien' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/repositories/:id',
                    name: 'RepositoryDetail',
                    component: () => import('@/views/pages/detail/RepositoryDetail.vue'),
                    meta: {
                        breadcrumb: {
                            label: (params, store) => {
                                const repo = store.getRepositoryById(params.id);
                                return repo?.name || repo?.id || 'Repositorium Details';
                            }
                        },
                        parentRoute: 'Repositories'
                    }
                },
                {
                    path: '/notes',
                    name: 'Notes',
                    component: () => import('@/views/pages/lists/NotesList.vue'),
                    meta: {
                        breadcrumb: { label: 'Notizen' },
                        parentRoute: 'Home'
                    }
                },
                {
                    path: '/notes/:id',
                    name: 'NoteDetail',
                    component: () => import('@/views/pages/detail/NoteDetail.vue'),
                    meta: {
                        breadcrumb: {
                            label: (params, store) => {
                                const note = store.getNoteById(params.id);
                                return 'Notiz ' + note?.id || 'Notiz Details';
                            }
                        },
                        parentRoute: 'Notes'
                    }
                }
            ]
        },
        {
            path: '/pages/notfound',
            name: 'notfound',
            component: () => import('@/views/pages/NotFound.vue')
        }
    ]
});

/**
 * Generiert ein Vue Router-Routenobjekt für die Navigation.
 * @param {string} entityId - Die ID der Entität.
 * @param {string} entityType - Der Typ der Entität (z.B. 'individual', 'location').
 * @returns {object} Ein gültiges Routenobjekt für <RouterLink> oder ein leeres Objekt.
 */
export function generateRoute(entityId, entityType) {
    if (!entityId || !entityType) return {};

    const routeMap = {
        individual: 'IndividualDetail',
        family: 'FamilyDetail',
        location: 'LocationDetail',
        media: 'MediaDetail',
        occupation: 'OccupationDetail',
        source: 'SourceDetail',
        repository: 'RepositoryDetail',
        note: 'NoteDetail'
    };

    const routeName = routeMap[entityType.toLowerCase()];
    if (routeName) {
        return { name: routeName, params: { id: entityId } };
    }

    console.warn(`Unbekannter Entitätstyp für Navigation: ${entityType}`);
    return {};
}

export default router;
