<script setup>
import { useToast } from 'primevue/usetoast';
import { ref } from 'vue';

const toast = useToast();
const fileupload = ref();

function upload() {
    fileupload.value.upload();
}

function onUpload() {
    toast.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded', life: 3000 });
}
</script>

<template>
    <div class="grid grid-cols-12 gap-8">
        <div class="col-span-full lg:col-span-6">
            <div class="card">
                <!--BEGIN ADVANCED FILE UPLOAD-->
                <!--Feature-rich file upload component with drag and drop interface, file preview, and multiple file selection-->
                <div class="font-semibold text-xl mb-4">Advanced</div>
                <FileUpload name="demo[]" @uploader="onUpload" :multiple="true" accept="image/*" :maxFileSize="1000000" customUpload />
                <!--END ADVANCED FILE UPLOAD-->
            </div>
        </div>
        <div class="col-span-full lg:col-span-6">
            <div class="card">
                <!--BEGIN BASIC FILE UPLOAD-->
                <!--Simplified file upload component with a file selector and separate upload button-->
                <div class="font-semibold text-xl mb-4">Basic</div>
                <div class="card flex flex-col gap-6 items-center justify-center">
                    <Toast />
                    <FileUpload ref="fileupload" mode="basic" name="demo[]" accept="image/*" :maxFileSize="1000000" @uploader="onUpload" customUpload />
                    <Button label="Upload" @click="upload" severity="secondary" />
                </div>
                <!--END BASIC FILE UPLOAD-->
            </div>
        </div>
    </div>
</template>
