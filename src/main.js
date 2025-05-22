import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

import Aura from '@primeuix/themes/aura'; // Stelle sicher, dass dieser Pfad korrekt ist
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';

import '@/assets/styles.scss'; // Stelle sicher, dass dieser Pfad korrekt ist
import { StyleClass } from 'primevue'; // Korrekter Import für die Direktive
import { createPinia } from 'pinia';

import { useGedcomStore } from '@/utils/gedcom-store.js'; // Pfad zu deiner Store-Datei

import gedcomJsonDataFromFile from '/public/data/gedcom_data.json'; // Pfad zu deiner JSON-Datei

const app = createApp(App);

const pinia = createPinia();

app.use(pinia);

const gedcomStore = useGedcomStore();

gedcomStore.loadGedcomJson(gedcomJsonDataFromFile);

app.use(router);
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            darkModeSelector: '.app-dark',
        }
    }
});
app.use(ToastService);
app.use(ConfirmationService);

app.directive('styleclass', StyleClass);

app.mount('#app');
