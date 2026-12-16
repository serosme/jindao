<script setup lang="ts">
const settings = useSettings()
</script>

<template>
  <UApp :toaster="{ position: 'bottom-center' }">
    <NuxtPage />
    <SettingsModal :settings="settings" />
  </UApp>
</template>
