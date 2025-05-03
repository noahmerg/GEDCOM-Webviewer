<script setup>
import { ref } from 'vue';

// split button items
const items = ref([
    {
        label: 'Save',
        icon: 'pi pi-check'
    },
    {
        label: 'Update',
        icon: 'pi pi-upload'
    },
    {
        label: 'Delete',
        icon: 'pi pi-trash'
    },
    {
        label: 'Home Page',
        icon: 'pi pi-home'
    }
]);
const cardMenu = ref([
    { label: 'Save', icon: 'pi pi-fw pi-check' },
    { label: 'Update', icon: 'pi pi-fw pi-refresh' },
    { label: 'Delete', icon: 'pi pi-fw pi-trash' }
]);
const menuRef = ref(null);

function toggle() {
    menuRef.value.toggle(event);
}
</script>

<template>
    <div class="flex flex-col">
        <div class="card">
            <!--BEGIN TOOLBAR-->
            <!--Container with three sections (start, center, end) for organizing buttons and inputs in a horizontal bar-->
            <div class="font-semibold text-xl mb-4">Toolbar</div>
            <Toolbar>
                <template #start>
                    <Button icon="pi pi-plus" class="mr-2" severity="secondary" text />
                    <Button icon="pi pi-print" class="mr-2" severity="secondary" text />
                    <Button icon="pi pi-upload" severity="secondary" text />
                </template>

                <template #center>
                    <IconField>
                        <InputIcon>
                            <i class="pi pi-search" />
                        </InputIcon>
                        <InputText placeholder="Search" />
                    </IconField>
                </template>

                <template #end> <SplitButton label="Save" :model="items"></SplitButton></template>
            </Toolbar>
            <!--END TOOLBAR-->
        </div>

        <div class="flex flex-col md:flex-row gap-8">
            <div class="md:w-1/2">
                <div class="card">
                    <!--BEGIN ACCORDION-->
                    <!--Stacked collapsible panels with headers that can be clicked to expand or collapse content-->
                    <div class="font-semibold text-xl mb-4">Accordion</div>
                    <Accordion value="0">
                        <AccordionPanel value="0">
                            <AccordionHeader>Header I</AccordionHeader>
                            <AccordionContent>
                                <p class="m-0">
                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
                                    commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit
                                    anim id est laborum.
                                </p>
                            </AccordionContent>
                        </AccordionPanel>
                        <AccordionPanel value="1">
                            <AccordionHeader>Header II</AccordionHeader>
                            <AccordionContent>
                                <p class="m-0">
                                    Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt
                                    explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Consectetur, adipisci velit, sed quia non
                                    numquam eius modi.
                                </p>
                            </AccordionContent>
                        </AccordionPanel>
                        <AccordionPanel value="2">
                            <AccordionHeader>Header III</AccordionHeader>
                            <AccordionContent>
                                <p class="m-0">
                                    At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident, similique
                                    sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil
                                    impedit quo minus.
                                </p>
                            </AccordionContent>
                        </AccordionPanel>
                    </Accordion>
                    <!--END ACCORDION-->
                </div>
                <div class="card">
                    <!--BEGIN TABS-->
                    <!--Tabbed interface for organizing content into multiple pages accessible via tab headers-->
                    <div class="font-semibold text-xl mb-4">Tabs</div>
                    <Tabs value="0">
                        <TabList>
                            <Tab value="0">Header I</Tab>
                            <Tab value="1">Header II</Tab>
                            <Tab value="2">Header III</Tab>
                        </TabList>
                        <TabPanels>
                            <TabPanel value="0">
                                <p class="m-0">
                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
                                    commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit
                                    anim id est laborum.
                                </p>
                            </TabPanel>
                            <TabPanel value="1">
                                <p class="m-0">
                                    Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt
                                    explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Consectetur, adipisci velit, sed quia non
                                    numquam eius modi.
                                </p>
                            </TabPanel>
                            <TabPanel value="2">
                                <p class="m-0">
                                    At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident, similique
                                    sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil
                                    impedit quo minus.
                                </p>
                            </TabPanel>
                        </TabPanels>
                    </Tabs>
                    <!--END TABS-->
                </div>
            </div>
            <div class="md:w-1/2 mt-6 md:mt-0">
                <div class="card">
                    <!--BEGIN PANEL-->
                    <!--Single container with a header and content area that can be toggled open or closed-->
                    <div class="font-semibold text-xl mb-4">Panel</div>
                    <Panel header="Header" :toggleable="true">
                        <p class="leading-normal m-0">
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                            consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est
                            laborum.
                        </p>
                    </Panel>
                    <!--END PANEL-->
                </div>
                <div class="card">
                    <!--BEGIN FIELDSET-->
                    <!--Form grouping element with a legend and toggleable content, similar to HTML fieldset but with added functionality-->
                    <div class="font-semibold text-xl mb-4">Fieldset</div>
                    <Fieldset legend="Legend" :toggleable="true">
                        <p class="leading-normal m-0">
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                            consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est
                            laborum.
                        </p>
                    </Fieldset>
                    <!--END FIELDSET-->
                </div>

                <!--BEGIN CARD-->
                <!--Container with header, content, and footer sections, enhanced with a popup menu for additional actions-->
                <Card>
                    <template v-slot:title>
                        <div class="flex items-center justify-between mb-0">
                            <div class="font-semibold text-xl mb-4">Card</div>
                            <Button icon="pi pi-plus" class="p-button-text" @click="toggle" />
                        </div>
                        <Menu id="config_menu" ref="menuRef" :model="cardMenu" :popup="true" />
                    </template>

                    <template v-slot:content>
                        <p class="leading-normal m-0">
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                            consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est
                            laborum.
                        </p>
                    </template>
                </Card>
                <!--END CARD-->
            </div>
        </div>

        <div class="card mt-8">
            <!--BEGIN DIVIDER-->
            <!--Separator line with optional content in the middle, can be horizontal or vertical based on layout-->
            <div class="font-semibold text-xl mb-4">Divider</div>
            <div class="flex flex-col md:flex-row">
                <div class="w-full md:w-5/12 flex flex-col items-center justify-center gap-3 py-5">
                    <div class="flex flex-col gap-2">
                        <label for="username">Username</label>
                        <InputText id="username" type="text" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label for="password">Password</label>
                        <InputText id="password" type="password" />
                    </div>
                    <div class="flex">
                        <Button label="Login" icon="pi pi-user" class="w-full max-w-[17.35rem] mx-auto"></Button>
                    </div>
                </div>
                <div class="w-full md:w-2/12">
                    <Divider layout="vertical" class="!hidden md:!flex"><b>OR</b></Divider>
                    <Divider layout="horizontal" class="!flex md:!hidden" align="center"><b>OR</b></Divider>
                </div>
                <div class="w-full md:w-5/12 flex items-center justify-center py-5">
                    <Button label="Sign Up" icon="pi pi-user-plus" severity="success" class="w-full max-w-[17.35rem] mx-auto"></Button>
                </div>
            </div>
            <!--END DIVIDER-->
        </div>

        <div class="card">
            <!--BEGIN SPLITTER-->
            <!--Resizable panels that can be oriented horizontally or vertically with nested layout support-->
            <div class="font-semibold text-xl mb-4">Splitter</div>
            <Splitter style="height: 300px" class="mb-8">
                <SplitterPanel :size="30" :minSize="10">
                    <div className="h-full flex items-center justify-center">Panel 1</div>
                </SplitterPanel>
                <SplitterPanel :size="70">
                    <Splitter layout="vertical">
                        <SplitterPanel :size="15">
                            <div className="h-full flex items-center justify-center">Panel 2</div>
                        </SplitterPanel>
                        <SplitterPanel :size="50">
                            <div className="h-full flex items-center justify-center">Panel 3</div>
                        </SplitterPanel>
                    </Splitter>
                </SplitterPanel>
            </Splitter>
            <!--END SPLITTER-->
        </div>
    </div>
</template>
