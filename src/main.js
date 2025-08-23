import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

import Aura from '@primeuix/themes/aura';
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';

import '@/assets/styles.scss';
import { StyleClass, Tooltip } from 'primevue';

import { useGedcomStore } from '@/utils/gedcom-store.js';

import gedcomJsonDataFromFile from '/public/data/gedcom_data.json';

const app = createApp(App);

const gedcomStore = useGedcomStore();

gedcomStore.loadGedcomJson(gedcomJsonDataFromFile);

app.use(router);
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            darkModeSelector: '.app-dark'
        }
    }
});
app.use(ToastService);
app.use(ConfirmationService);

app.directive('styleclass', StyleClass);
app.directive('tooltip', Tooltip);

app.mount('#app');
