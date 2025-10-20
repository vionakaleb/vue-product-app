<template>
  <n-config-provider>
    <n-message-provider>
      <n-dialog-provider>
        <main>
          <router-view />
        </main>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup>
import { RouterView } from "vue-router";
import { NConfigProvider, NMessageProvider, NDialogProvider } from "naive-ui";
</script>

<style>
body {
  background-color: #f0f2f5;
}
</style>
