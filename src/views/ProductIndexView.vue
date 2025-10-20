<template>
  <div class="p-8">
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">Daftar Produk</h1>
      <n-button type="primary" @click="$router.push('/products/create')">
        + Tambah Barang
      </n-button>
    </div>
    <ProductList />
  </div>
</template>

<script setup>
import { NButton } from "naive-ui";
import ProductList from "../components/product/ProductList.vue";
</script>
