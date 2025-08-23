<template>
    <!-- This component displays a skeleton loader for a detail page. -->
    <!-- It is used to provide a visual placeholder while the data is being loaded. -->
    <div class="card p-4 md:p-6">
        <!-- Skeleton for the title -->
        <div class="mb-6">
            <Skeleton width="40%" height="1.75rem"></Skeleton>
        </div>

        <div class="flex flex-col md:flex-row gap-6">
            <!-- Left column with skeletons for image and other info blocks -->
            <div class="w-full md:w-1/3 lg:w-1/4">
                <div class="flex flex-col gap-6">
                    <Skeleton width="100%" height="220px" class="rounded-lg"></Skeleton>
                    <Skeleton width="100%" height="80px" class="rounded-lg"></Skeleton>
                    <Skeleton width="100%" height="120px" class="rounded-lg"></Skeleton>
                </div>
            </div>
            <Divider layout="vertical" />
            <!-- Right column with a large skeleton for the main content -->
            <div class="flex-1">
                <div class="h-full">
                    <Skeleton width="100%" height="100%"></Skeleton>
                </div>
            </div>
        </div>
    </div>
</template>
