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
                },
                // FORMLAYOUT
                // Probably won't be used in the future since the WEBVIEWER is a viewer and
                // won't be used to edit any data, so no forms needed probably.
                {
                    path: '/uikit/formlayout',
                    name: 'formlayout',
                    component: () => import('@/views/uikit/FormLayout.vue')
                },
                //INPUT
                // Most of them probably won't be needed as they all serve the porpuse of putting information in
                // can be to filter data or to search for something however.
                {
                    path: '/uikit/input',
                    name: 'input',
                    component: () => import('@/views/uikit/InputDoc.vue')
                },
                //BUTTON
                // These will probably be helpful, but only some of them, since they all just show a different style
                // again can be used for filter or search buttons or to open certain elements in a bigger view
                {
                    path: '/uikit/button',
                    name: 'button',
                    component: () => import('@/views/uikit/ButtonDoc.vue')
                },
                // TABLE
                // table will be used to show data in a table format that can be sorted and filtered
                {
                    path: '/uikit/table',
                    name: 'table',
                    component: () => import('@/views/uikit/TableDoc.vue')
                },
                // LIST
                // lists seem useful as they just show data which is the whole point of the webVIEWER
                {
                    path: '/uikit/list',
                    name: 'list',
                    component: () => import('@/views/uikit/ListDoc.vue')
                },
                // TREE
                // doesn't seem like we will need this, since family tree should be visualized in a graphical way
                {
                    path: '/uikit/tree',
                    name: 'tree',
                    component: () => import('@/views/uikit/TreeDoc.vue')
                },
                // PANEL
                // this one seems useful since its just different ways to show data, but im not sure yet which ones will be useful
                {
                    path: '/uikit/panel',
                    name: 'panel',
                    component: () => import('@/views/uikit/PanelsDoc.vue')
                },
                // OVERLAY
                // different ways to show addiional info as a overlay of different forms, not sure how this one can be used, but it seems useful for different kinds of additional infos
                {
                    path: '/uikit/overlay',
                    name: 'overlay',
                    component: () => import('@/views/uikit/OverlayDoc.vue')
                },
                // MEDIA
                // atleast image will be used, maybe galleria
                {
                    path: '/uikit/media',
                    name: 'media',
                    component: () => import('@/views/uikit/MediaDoc.vue')
                },
                // MESSAGE
                // Toasts seem useful and maybe the different basic messages
                {
                    path: '/uikit/message',
                    name: 'message',
                    component: () => import('@/views/uikit/MessagesDoc.vue')
                },
                // FILE
                // wont be needed as this is only for file uploading
                {
                    path: '/uikit/file',
                    name: 'file',
                    component: () => import('@/views/uikit/FileDoc.vue')
                },
                // MENU
                // different complex menubars, some of them deffo can be used but not sure which
                {
                    path: '/uikit/menu',
                    name: 'menu',
                    component: () => import('@/views/uikit/MenuDoc.vue')
                },
                // CHART
                // maybe used later for statistics
                {
                    path: '/uikit/charts',
                    name: 'charts',
                    component: () => import('@/views/uikit/ChartDoc.vue')
                },
                //MISC
                // some might be useful here
                // progressbar
                // Badges - like the notification badges with a number
                // Avatar - like the github contributors
                // Label circle - profile picture looking labels with a letter
                // icon badge - Badge for an icon?
                // scroll to top - button to scroll to top of an element
                // Tag - different kind of tags
                // Chip
                // skeleton - simulates loading animation for specific elements
                {
                    path: '/uikit/misc',
                    name: 'misc',
                    component: () => import('@/views/uikit/MiscDoc.vue')
                },
                // TIMELINE
                // different kinds of timelines, deffo will be used for well timelines of people or something
                {
                    path: '/uikit/timeline',
                    name: 'timeline',
                    component: () => import('@/views/uikit/TimelineDoc.vue')
                }
            ]
        },
        // NOT FOUND PAGE
        // maybe will be used
        {
            path: '/pages/notfound',
            name: 'notfound',
            component: () => import('@/views/pages/NotFound.vue')
        }
    ]
});

export default router;
