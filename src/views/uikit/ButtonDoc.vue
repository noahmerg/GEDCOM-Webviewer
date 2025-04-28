<script setup>
import { ref } from 'vue';

// array used for SplitButton dropdown menu: label=text to display, icon=icon to display, seperator=creates a dividing line
//in the teamplate these itesm are pased to splitbutton using :model="items"
const items = ref([
    {
        label: 'Update',
        icon: 'pi pi-refresh'
    },
    {
        label: 'Delete',
        icon: 'pi pi-times'
    },
    {
        separator: true
    },
    {
        label: 'Home',
        icon: 'pi pi-home'
    }
]);

// array used for loading state of buttons: true=loading, false=not loading
const loading = ref([false, false, false]);

//t takes an index parameter to know which button to load, sets the loading state to true, and back to false after 1 second
function load(index) {
    loading.value[index] = true;
    setTimeout(() => (loading.value[index] = false), 1000);
}
</script>

<template>
    <div class="flex flex-col md:flex-row gap-8">
        <div class="md:w-1/2">
            <div class="card flex flex-col gap-4">
                <!--BEGIN DEFAULT-->
                <!--Basic button variations including default, disabled, and link styles-->
                <div class="font-semibold text-xl">Default</div>
                <div class="flex flex-wrap gap-2">
                    <Button label="Submit"></Button>
                    <Button label="Disabled" :disabled="true"></Button>
                    <Button label="Link" class="p-button-link" />
                </div>
                <!--END DEFAULT-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN SEVERITIES-->
                <!--Different severity levels for buttons to indicate various contexts and states-->
                <div class="font-semibold text-xl">Severities</div>
                <div class="flex flex-wrap gap-2">
                    <Button label="Primary" />
                    <Button label="Secondary" severity="secondary" />
                    <Button label="Success" severity="success" />
                    <Button label="Info" severity="info" />
                    <Button label="Warn" severity="warn" />
                    <Button label="Help" severity="help" />
                    <Button label="Danger" severity="danger" />
                    <Button label="Contrast" severity="contrast" />
                </div>
                <!--END SEVERITIES-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN TEXT-->
                <!--Text buttons with minimal styling and different severity options-->
                <div class="font-semibold text-xl">Text</div>
                <div class="flex flex-wrap gap-2">
                    <Button label="Primary" text />
                    <Button label="Secondary" severity="secondary" text />
                    <Button label="Success" severity="success" text />
                    <Button label="Info" severity="info" text />
                    <Button label="Warn" severity="warn" text />
                    <Button label="Help" severity="help" text />
                    <Button label="Danger" severity="danger" text />
                    <Button label="Plain" plain text />
                </div>
                <!--END TEXT-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN OUTLINED-->
                <!--Buttons with outline styles and various severity options-->
                <div class="font-semibold text-xl">Outlined</div>
                <div class="flex flex-wrap gap-2">
                    <Button label="Primary" outlined />
                    <Button label="Secondary" severity="secondary" outlined />
                    <Button label="Success" severity="success" outlined />
                    <Button label="Info" severity="info" outlined />
                    <Button label="warn" severity="warn" outlined />
                    <Button label="Help" severity="help" outlined />
                    <Button label="Danger" severity="danger" outlined />
                    <Button label="Contrast" severity="contrast" outlined />
                </div>
                <!--END OUTLINED-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN BUTTON GROUP-->
                <!--Group of buttons that are visually connected as a single component-->
                <div class="font-semibold text-xl">Group</div>
                <div class="flex flex-wrap gap-2">
                    <ButtonGroup>
                        <Button label="Save" icon="pi pi-check" />
                        <Button label="Delete" icon="pi pi-trash" />
                        <Button label="Cancel" icon="pi pi-times" />
                    </ButtonGroup>
                </div>
                <!--END BUTTON GROUP-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN SPLIT BUTTON-->
                <!--Button with primary action and dropdown menu for related actions-->
                <div class="font-semibold text-xl">SplitButton</div>
                <div class="flex flex-wrap gap-2">
                    <SplitButton label="Save" :model="items"></SplitButton>
                    <SplitButton label="Save" :model="items" severity="secondary"></SplitButton>
                    <SplitButton label="Save" :model="items" severity="success"></SplitButton>
                    <SplitButton label="Save" :model="items" severity="info"></SplitButton>
                    <SplitButton label="Save" :model="items" severity="warn"></SplitButton>
                    <SplitButton label="Save" :model="items" severity="help"></SplitButton>
                    <SplitButton label="Save" :model="items" severity="danger"></SplitButton>
                    <SplitButton label="Save" :model="items" severity="contrast"></SplitButton>
                </div>
                <!--END SPLIT BUTTON-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN TEMPLATING-->
                <!--Custom button content using slots for advanced customization-->
                <div class="font-semibold text-xl">Templating</div>
                <div class="flex flex-wrap gap-2">
                    <Button type="button">
                        <img alt="logo" src="/demo/images/logo-white.svg" style="width: 1.5rem" />
                    </Button>
                    <Button type="button" outlined severity="success">
                        <img alt="logo" src="/demo/images/logo.svg" style="width: 1.5rem" />
                        <span class="ml-2 text-bold">PrimeVue</span>
                    </Button>
                </div>
                <!--END TEMPLATING-->
            </div>
        </div>
        <div class="md:w-1/2">
            <div class="card flex flex-col gap-4">
                <!--BEGIN ICONS-->
                <!--Buttons with icons, either alone or with labels (left or right)-->
                <div class="font-semibold text-xl">Icons</div>
                <div class="flex flex-wrap gap-2">
                    <Button icon="pi pi-star-fill" class="mr-2 mb-2"></Button>
                    <Button label="Bookmark" icon="pi pi-bookmark" class="mr-2 mb-2"></Button>
                    <Button label="Bookmark" icon="pi pi-bookmark" iconPos="right" class="mr-2 mb-2"></Button>
                </div>
                <!--END ICONS-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN RAISED-->
                <!--Buttons with drop shadow-->
                <div class="font-semibold text-xl">Raised</div>
                <div class="flex flex-wrap gap-2">
                    <Button label="Primary" raised />
                    <Button label="Secondary" severity="secondary" raised />
                    <Button label="Success" severity="success" raised />
                    <Button label="Info" severity="info" raised />
                    <Button label="Warn" severity="warn" raised />
                    <Button label="Help" severity="help" raised />
                    <Button label="Danger" severity="danger" raised />
                    <Button label="Contrast" severity="contrast" raised />
                </div>
                <!--END RAISED-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN ROUNDED-->
                <!--Buttons with rounded corners-->
                <div class="font-semibold text-xl">Rounded</div>
                <div class="flex flex-wrap gap-2">
                    <Button label="Primary" rounded />
                    <Button label="Secondary" severity="secondary" rounded />
                    <Button label="Success" severity="success" rounded />
                    <Button label="Info" severity="info" rounded />
                    <Button label="Warn" severity="warn" rounded />
                    <Button label="Help" severity="help" rounded />
                    <Button label="Danger" severity="danger" rounded />
                    <Button label="Contrast" severity="contrast" rounded />
                </div>
                <!--END ROUNDED-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN ROUNDED ICONS-->
                <!--Icon-only buttons as a circle-->
                <div class="font-semibold text-xl">Rounded Icons</div>
                <div class="flex flex-wrap gap-2">
                    <Button icon="pi pi-check" rounded />
                    <Button icon="pi pi-bookmark" severity="secondary" rounded />
                    <Button icon="pi pi-search" severity="success" rounded />
                    <Button icon="pi pi-user" severity="info" rounded />
                    <Button icon="pi pi-bell" severity="warn" rounded />
                    <Button icon="pi pi-heart" severity="help" rounded />
                    <Button icon="pi pi-times" severity="danger" rounded />
                </div>
                <!--END ROUNDED ICONS-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN ROUNDED TEXT-->
                <!--Icon only buttons but with a drop shadow and colored icons-->
                <div class="font-semibold text-xl">Rounded Text</div>
                <div class="flex flex-wrap gap-2">
                    <Button icon="pi pi-check" text raised rounded />
                    <Button icon="pi pi-bookmark" severity="secondary" text raised rounded />
                    <Button icon="pi pi-search" severity="success" text raised rounded />
                    <Button icon="pi pi-user" severity="info" text raised rounded />
                    <Button icon="pi pi-bell" severity="warn" text raised rounded />
                    <Button icon="pi pi-heart" severity="help" text raised rounded />
                    <Button icon="pi pi-times" severity="danger" text raised rounded />
                </div>
                <!--END ROUNDED TEXT-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN ROUNDED OUTLINED-->
                <!--Icon only buttons with a colored outline-->
                <div class="font-semibold text-xl">Rounded Outlined</div>
                <div class="flex flex-wrap gap-2">
                    <Button icon="pi pi-check" rounded outlined />
                    <Button icon="pi pi-bookmark" severity="secondary" rounded outlined />
                    <Button icon="pi pi-search" severity="success" rounded outlined />
                    <Button icon="pi pi-user" severity="info" rounded outlined />
                    <Button icon="pi pi-bell" severity="warn" rounded outlined />
                    <Button icon="pi pi-heart" severity="help" rounded outlined />
                    <Button icon="pi pi-times" severity="danger" rounded outlined />
                </div>
                <!--END ROUNDED OUTLINED-->
            </div>
            <div class="card flex flex-col gap-4">
                <!--BEGIN LOADING-->
                <!--Buttons that can display a loading state to indicate processing-->
                <div class="font-semibold text-xl">Loading</div>
                <div class="flex flex-wrap gap-2">
                    <Button type="button" class="mr-2 mb-2" label="Search" icon="pi pi-search" :loading="loading[0]" @click="load(0)" />
                    <Button type="button" class="mr-2 mb-2" label="Search" icon="pi pi-search" iconPos="right" :loading="loading[1]" @click="load(1)" />
                    <Button type="button" class="mr-2 mb-2" icon="pi pi-search" :loading="loading[2]" @click="load(2)" />
                    <Button type="button" class="mr-2 mb-2" label="Search" :loading="loading[3]" @click="load(3)" />
                </div>
                <!--END LOADING-->
            </div>
        </div>
    </div>
</template>
