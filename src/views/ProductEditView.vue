<template>
  <div class="p-8">
    <ProductForm :id="productId" />
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import ProductForm from "../components/product/ProductForm.vue";

const route = useRoute();
const productId = computed(() => route.params.id);
</script>
