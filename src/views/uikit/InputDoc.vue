das<script setup>
import { CountryService } from '@/service/CountryService';
import { NodeService } from '@/service/NodeService';
import { onMounted, ref } from 'vue';

// used to store all sorts of data from the inputs
// ref(...) is a Vue 3 feature that allows to create reactive variables, meaning that they can be observed and update every component that uses them
const floatValue = ref(null);
const autoValue = ref(null);
const selectedAutoValue = ref(null);
const autoFilteredValue = ref([]);
const calendarValue = ref(null);
const inputNumberValue = ref(null);
const sliderValue = ref(50);
const ratingValue = ref(null);
const colorValue = ref('#1976D2');
const radioValue = ref(null);
const checkboxValue = ref([]);
const switchValue = ref(false);
const listboxValues = ref([
    { name: 'New York', code: 'NY' },
    { name: 'Rome', code: 'RM' },
    { name: 'London', code: 'LDN' },
    { name: 'Istanbul', code: 'IST' },
    { name: 'Paris', code: 'PRS' }
]);
const listboxValue = ref(null);
const dropdownValues = ref([
    { name: 'New York', code: 'NY' },
    { name: 'Rome', code: 'RM' },
    { name: 'London', code: 'LDN' },
    { name: 'Istanbul', code: 'IST' },
    { name: 'Paris', code: 'PRS' }
]);
const dropdownValue = ref(null);
const multiselectValues = ref([
    { name: 'Australia', code: 'AU' },
    { name: 'Brazil', code: 'BR' },
    { name: 'China', code: 'CN' },
    { name: 'Egypt', code: 'EG' },
    { name: 'France', code: 'FR' },
    { name: 'Germany', code: 'DE' },
    { name: 'India', code: 'IN' },
    { name: 'Japan', code: 'JP' },
    { name: 'Spain', code: 'ES' },
    { name: 'United States', code: 'US' }
]);

const multiselectValue = ref(null);
const toggleValue = ref(false);
const selectButtonValue = ref(null);
const selectButtonValues = ref([{ name: 'Option 1' }, { name: 'Option 2' }, { name: 'Option 3' }]);
const knobValue = ref(50);
const inputGroupValue = ref(false);
const treeSelectNodes = ref(null);
const selectedNode = ref(null);

// onMounted is a Vue 3 lifecycle hook that is called after the component is mounted
onMounted(() => {
    // get the list of countries to populate the autocomplete
    CountryService.getCountries().then((data) => (autoValue.value = data));
    // get the list of nodes to populate the treeselect
    NodeService.getTreeNodes().then((data) => (treeSelectNodes.value = data));
});

// function to search the country list using the autocomplete
function searchCountry(event) {
    setTimeout(() => {
        if (!event.query.trim().length) {
            autoFilteredValue.value = [...autoValue.value];
        } else {
            autoFilteredValue.value = autoValue.value.filter((country) => {
                return country.name.toLowerCase().startsWith(event.query.toLowerCase());
            });
        }
    }, 250);
}
</script>

<template>
    <Fluid class="flex flex-col md:flex-row gap-8">
        <div class="md:w-1/2">
            <div class="card flex flex-col gap-4">

                <!--BEGIN BASIC INPUT TEXT-->
                <!--showcases 3 Variations: default, disabled and invalid-->
                <div class="font-semibold text-xl">InputText</div>
                <div class="flex flex-col md:flex-row gap-4">
                    <InputText type="text" placeholder="Default" />
                    <InputText type="text" placeholder="Disabled" :disabled="true" />
                    <InputText type="text" placeholder="Invalid" invalid />
                </div>
                <!--END BASIC INPUT TEXT-->

                <!--BEGIN ICON INPUT TEXT-->
                <!--showcases 2 variations: left and right-->
                <div class="font-semibold text-xl">Icons</div>
                <IconField>
                    <InputIcon class="pi pi-user" />
                    <InputText type="text" placeholder="Username" />
                </IconField>
                <IconField iconPosition="left">
                    <InputText type="text" placeholder="Search" />
                    <InputIcon class="pi pi-search" />
                </IconField>
                <!--END ICON INPUT TEXT-->

                <!--BEGIN FLOAT LABEL INPUT TEXT-->
                <!--basically the label floats above the input field when text is entered-->
                <div class="font-semibold text-xl">Float Label</div>
                <FloatLabel>
                    <InputText id="username" type="text" v-model="floatValue" />
                    <label for="username">Username</label>
                </FloatLabel>
                <!--BEGIN FLOAT LABEL INPUT TEXT-->

                <!--BEGIN AUTORESIZE INPUT TEXT-->
                <!--resizes automatically as more text is entered, rows and cols define default size-->
                <div class="font-semibold text-xl">Textarea</div>
                <Textarea placeholder="Your Message" :autoResize="true" rows="3" cols="30" />
                <!--END AUTORESIZE INPUT TEXT-->

                <!--BEGIN AUTOCOMPLETE INPUT TEXT-->
                <!--v-model is a two way data binding in vue, when a user selects a value, selectedAutoValue is updated, and when its changed programmatically the input changes aswell-->
                <!--:suggestions is a prop that provieds the list of suggestions, : is shorthand for v-bind-->
                <!--@autocomplete is the event handler that is triggered when a user types in the input, @ is shorthand vor v-on-->
                <div class="font-semibold text-xl">AutoComplete</div>
                <AutoComplete v-model="selectedAutoValue" :suggestions="autoFilteredValue" optionLabel="name" placeholder="Search" dropdown multiple display="chip" @complete="searchCountry($event)" />
                <!--END AUTOCOMPLETE INPUT TEXT-->

                <!--BEGIN DATEPICKER INPUT-->
                <!--:showIcon is for the calender icon which can be used to open the selection (it still opens when disabled by clicking into the text field-->
                <!--:showButtonBar is enables 2 options below the calendar to choose Today as a date, or clear the section-->
                <div class="font-semibold text-xl">DatePicker</div>
                <DatePicker :showIcon="false" :showButtonBar="true" v-model="calendarValue"></DatePicker>
                <!--END DATEPICKER INPUT-->

                <!--BEGIN BASIC NUMBER INPUT-->
                <div class="font-semibold text-xl">InputNumber</div>
                <InputNumber v-model="inputNumberValue" showButtons mode="decimal"></InputNumber>
                <!--END BASIC NUMBER INPUT-->
            </div>


            <div class="card flex flex-col gap-4">
                <!--BEGIN SLIDER NUMBER INPUT-->
                <div class="font-semibold text-xl">Slider</div>
                <InputText v-model.number="sliderValue" />
                <Slider v-model="sliderValue" />
                <!--END SLIDER NUMBER INPUT-->

                <div class="flex flex-row mt-6">
                    <!--BEGIN RATING INPUT-->
                    <div class="flex flex-col gap-4 w-1/2">
                        <div class="font-semibold text-xl">Rating</div>
                        <Rating v-model="ratingValue" />
                    </div>
                    <!--END RATING INPUT-->

                    <!--BEGIN COLOR PICKER-->
                    <div class="flex flex-col gap-4 w-1/2">
                        <div class="font-semibold text-xl">ColorPicker</div>
                        <ColorPicker style="width: 2rem" v-model="colorValue" />
                    </div>
                    <!--END COLOR PICKER-->
                </div>

                <!--BEGIN KNOB-->
                <div class="font-semibold text-xl">Knob</div>
                <Knob v-model="knobValue" :step="10" :min="-50" :max="50" valueTemplate="{value}%" />
                <!--END KNOB-->
            </div>
        </div>
        <div class="md:w-1/2">
            <div class="card flex flex-col gap-4">
                <!--BEGIN RADIO BUTTON-->
                <!--name="option" is used for HTML Button grouping; v-model="radioValue" is used for VUE Button grouping-->
                <div class="font-semibold text-xl">RadioButton</div>
                <div class="flex flex-col md:flex-row gap-4">
                    <div class="flex items-center">
                        <RadioButton id="option1" name="option" value="Chicago" v-model="radioValue" />
                        <label for="option1" class="leading-none ml-2">Chicago</label>
                    </div>
                    <div class="flex items-center">
                        <RadioButton id="option2" name="option" value="Los Angeles" v-model="radioValue" />
                        <label for="option2" class="leading-none ml-2">Los Angeles</label>
                    </div>
                    <div class="flex items-center">
                        <RadioButton id="option3" name="option" value="New York" v-model="radioValue" />
                        <label for="option3" class="leading-none ml-2">New York</label>
                    </div>
                </div>
                <!--END RADIO BUTTON-->

                <!--BEGIN CHECKBOX BUTTON-->
                <!--again option and v-model for grouping, but checkboxValue is an array, unlike radioValue-->
                <div class="font-semibold text-xl">Checkbox</div>
                <div class="flex flex-col md:flex-row gap-4">
                    <div class="flex items-center">
                        <Checkbox id="checkOption1" name="option" value="Chicago" v-model="checkboxValue" />
                        <label for="checkOption1" class="ml-2">Chicago</label>
                    </div>
                    <div class="flex items-center">
                        <Checkbox id="checkOption2" name="option" value="Los Angeles" v-model="checkboxValue" />
                        <label for="checkOption2" class="ml-2">Los Angeles</label>
                    </div>
                    <div class="flex items-center">
                        <Checkbox id="checkOption3" name="option" value="New York" v-model="checkboxValue" />
                        <label for="checkOption3" class="ml-2">New York</label>
                    </div>
                </div>

                <!--BEGIN TOGGLE SWITCH-->
                <div class="font-semibold text-xl">ToggleSwitch</div>
                <ToggleSwitch v-model="switchValue" />
                <!--END TOGGLE SWITCH-->
            </div>

            <div class="card flex flex-col gap-4">
                <!--BEGIN LISTBOX-->
                <!--Listbox is used to select one or more values from a list of items-->
                <!--Listbox options are always visible unless filtered by user-->
                <div class="font-semibold text-xl">Listbox</div>
                <Listbox v-model="listboxValue" :options="listboxValues" optionLabel="name" :filter="true" />
                <!--END LISTBOX-->

                <!--BEGIN SELECT-->
                <div class="font-semibold text-xl">Select</div>
                <Select v-model="dropdownValue" :options="dropdownValues" optionLabel="name" placeholder="Select" />
                <!--END SELECT-->

                <!--BEGIN MULTISELECT-->
                <div class="font-semibold text-xl">MultiSelect</div>
                <MultiSelect v-model="multiselectValue" :options="multiselectValues" optionLabel="name" placeholder="Select Countries" :filter="true">
                    <template #value="slotProps">
                        <div class="inline-flex items-center py-1 px-2 bg-primary text-primary-contrast rounded-border mr-2" v-for="option of slotProps.value" :key="option.code">
                            <span :class="'mr-2 flag flag-' + option.code.toLowerCase()" style="width: 18px; height: 12px" />
                            <div>{{ option.name }}</div>
                        </div>
                        <template v-if="!slotProps.value || slotProps.value.length === 0">
                            <div class="p-1">Select Countries</div>
                        </template>
                    </template>
                    <template #option="slotProps">
                        <div class="flex items-center">
                            <span :class="'mr-2 flag flag-' + slotProps.option.code.toLowerCase()" style="width: 18px; height: 12px" />
                            <div>{{ slotProps.option.name }}</div>
                        </div>
                    </template>
                </MultiSelect>
                <!--END MULTISELECT-->

                <!--BEGIN TREESELECT-->
                <!--tree select is a tree dropdown menu where each option can hold more options-->
                <div class="font-semibold text-xl">TreeSelect</div>
                <TreeSelect v-model="selectedNode" :options="treeSelectNodes" placeholder="Select Item"></TreeSelect>
                <!--END TREESELECT-->
            </div>

            <div class="card flex flex-col gap-4">
                <!--BEGIN TOGGLEBUTTON-->
                <!--unlike the toggle switch this is designed like a button and changes design according to its state-->
                <div class="font-semibold text-xl">ToggleButton</div>
                <ToggleButton v-model="toggleValue" onLabel="Yes" offLabel="No" :style="{ width: '10em' }" />
                <!--END TOGGLEBUTTON-->

                <!--BEGIN SELECT BUTTON-->
                <!--basically the same as RadioButton/Checkboxes but designed as a button-->
                <div class="font-semibold text-xl">SelectButton</div>
                <SelectButton v-model="selectButtonValue" :options="selectButtonValues" optionLabel="name" />
                <!--END SELECT BUTTON-->
            </div>
        </div>
    </Fluid>
    <!-- InputGroup is a container component that visually combines multiple inputs, buttons, or add-ons (like icons or text) into a single cohesive form element-->
    <Fluid class="flex mt-8">
        <div class="card flex flex-col gap-4 w-full">
            <!--BEGIN INPUT GROUP-->
            <div class="font-semibold text-xl">InputGroup</div>
            <div class="flex flex-col md:flex-row gap-4">
                <InputGroup>
                    <InputGroupAddon>
                        <i class="pi pi-user"></i>
                    </InputGroupAddon>
                    <InputText placeholder="Username" />
                </InputGroup>
                <InputGroup>
                    <InputGroupAddon>
                        <i class="pi pi-clock"></i>
                    </InputGroupAddon>
                    <InputGroupAddon>
                        <i class="pi pi-star-fill"></i>
                    </InputGroupAddon>
                    <InputNumber placeholder="Price" />
                    <InputGroupAddon>$</InputGroupAddon>
                    <InputGroupAddon>.00</InputGroupAddon>
                </InputGroup>
            </div>
            <div class="flex flex-col md:flex-row gap-4">
                <InputGroup>
                    <Button label="Search" />
                    <InputText placeholder="Keyword" />
                </InputGroup>
                <InputGroup>
                    <InputGroupAddon>
                        <Checkbox v-model="inputGroupValue" :binary="true" />
                    </InputGroupAddon>
                    <InputText placeholder="Confirm" />
                </InputGroup>
            </div>
            <!--END INPUT GROUP-->
        </div>
    </Fluid>
</template>
