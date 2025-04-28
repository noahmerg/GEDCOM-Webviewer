<script setup>
import { NodeService } from '@/service/NodeService';
import { onMounted, ref } from 'vue';

const treeValue = ref(null);
const selectedTreeValue = ref(null);
const treeTableValue = ref(null);
const selectedTreeTableValue = ref(null);

// onMounted is a Vue lifecycle hook that loads hierarchical data for both tree components when the component is mounted
// fetches standard tree nodes for the Tree component and specialized table-formatted tree nodes for the TreeTable component
onMounted(() => {
    NodeService.getTreeNodes().then((data) => (treeValue.value = data));
    NodeService.getTreeTableNodes().then((data) => (treeTableValue.value = data));
});
</script>

<template>
    <div class="card">
        <!--BEGIN TREE-->
        <!--Hierarchical tree component with checkbox selection for displaying and navigating nested data structures-->
        <div class="font-semibold text-xl">Tree</div>
        <Tree :value="treeValue" selectionMode="checkbox" v-model:selectionKeys="selectedTreeValue"></Tree>
        <!--END TREE-->
    </div>

    <div class="card">
        <!--BEGIN TREETABLE-->
        <!--Combines tree and table components to display hierarchical data with multiple columns and checkbox selection-->
        <div class="font-semibold text-xl mb-4">TreeTable</div>
        <TreeTable :value="treeTableValue" selectionMode="checkbox" v-model:selectionKeys="selectedTreeTableValue">
            <Column field="name" header="Name" :expander="true"></Column>
            <Column field="size" header="Size"></Column>
            <Column field="type" header="Type"></Column>
        </TreeTable>
        <!--END TREETABLE-->
    </div>
</template>
