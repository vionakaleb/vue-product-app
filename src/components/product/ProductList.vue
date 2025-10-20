<template>
  <n-card>
    <div class="flex justify-between items-center mb-4 min-h-[40px]">
      <div v-if="checkedKeys.length === 0">
        <n-tabs type="segment" v-model:value="activeTab">
          <n-tab name="all" class="mx-4" style="padding: 0 20px">
            Semua Barang ({{ productStore.productCounts.all }})
          </n-tab>
          <n-tab name="active" class="mx-4" style="padding: 0 20px">
            Aktif ({{ productStore.productCounts.active }})
          </n-tab>
          <n-tab name="inactive" class="mx-4" style="padding: 0 20px">
            Nonaktif ({{ productStore.productCounts.inactive }})
          </n-tab>
        </n-tabs>
      </div>

      <div v-else class="flex items-center gap-4">
        <span class="font-semibold text-gray-700"
          >{{ checkedKeys.length }} Produk dipilih</span
        >
        <n-button @click="handleBulkUpdate(true)">Aktifkan</n-button>
        <n-button @click="handleBulkUpdate(false)">Nonaktifkan</n-button>
      </div>

      <div class="flex items-center gap-4">
        <div class="flex content-center items-center">
          <span class="w-32">Tampilkan</span>
          <n-select
            :value="pagination.pageSize"
            :options="pageOptions"
            @update:value="handlePageSizeChange"
          />
        </div>
        <n-input
          v-model:value="searchQuery"
          placeholder="Cari barang"
          clearable
        />
      </div>
    </div>

    <n-data-table
      remote
      :columns="columns"
      :data="productStore.products"
      :loading="productStore.loading"
      :pagination="pagination"
      :row-key="(row) => row.id"
      :checked-row-keys="checkedKeys"
      @update:checked-row-keys="handleCheck"
      @update:page="handlePageChange"
      @update:page-size="handlePageSizeChange"
      :render-expand="renderExpand"
    />
  </n-card>
</template>

<script setup>
import { ref, h, onMounted, computed, watch, vShow } from "vue";
import { useProductStore } from "../../store/product";
import {
  NDataTable,
  NButton,
  NInput,
  NSelect,
  NSwitch,
  NTag,
  NTabs,
  NTab,
  NCard,
  useMessage,
} from "naive-ui";
import { useRouter } from "vue-router";

const productStore = useProductStore();
const router = useRouter();
const message = useMessage();
const searchQuery = ref("");
const activeTab = ref("all");
const searchDebounceTimer = ref(null);

const pagination = computed(() => ({
  page: productStore.paginationInfo.current_page,
  pageSize: productStore.paginationInfo.limit,
  itemCount: productStore.paginationInfo.total_items,
}));
const pageOptions = [
  { label: "5", value: 5 },
  { label: "10", value: 10 },
  { label: "25", value: 25 },
];

const checkedKeys = ref([]);

const handleCheck = (keys) => {
  const newCheckedKeys = new Set();

  keys.forEach((productId) => {
    newCheckedKeys.add(productId);

    const product = productStore.products.find((p) => p.id === productId);

    if (product && product.has_variant && product.variant_item) {
      product.variant_item.forEach((variant) => {
        newCheckedKeys.add(variant.id);
      });
    }
  });

  const finalKeys = Array.from(newCheckedKeys);
  checkedKeys.value = finalKeys;
  productStore.checkedProductKeys = finalKeys;
};

const fetchData = () => {
  productStore.fetchProducts({
    status: activeTab.value,
    search: searchQuery.value,
    page: pagination.value.page,
    limit: pagination.value.pageSize,
  });
};

onMounted(fetchData);

watch([activeTab, searchQuery], () => {
  clearTimeout(searchDebounceTimer.value);
  searchDebounceTimer.value = setTimeout(() => {
    handlePageChange(1);
  }, 300);
});

const handlePageChange = (currentPage) => {
  productStore.paginationInfo.current_page = currentPage;
  fetchData();
};

const handlePageSizeChange = (pageSize) => {
  productStore.paginationInfo.limit = pageSize;
  handlePageChange(1);
};

function handleBulkUpdate(newStatus) {
  const statusText = newStatus ? "diaktifkan" : "dinonaktifkan";
  productStore.bulkUpdateStatus(checkedKeys.value, newStatus).then(() => {
    if (productStore.isApiSuccess) {
      message.success(
        `${checkedKeys.value.length} item berhasil ${statusText}.`
      );
      checkedKeys.value = [];
    } else {
      message.error(productStore.apiMessage);
    }
  });
}

const columns = [
  {
    type: "selection",
    disabled: (row) => row.has_variant,
  },
  {
    title: "Nama Barang",
    key: "name",
    render(row) {
      const imageNode = h("img", {
        src: row.image ? import.meta.env.VITE_BASE_URL + `/${row.image}` : "",
        class: "w-10 h-10 object-cover rounded mr-3 flex-shrink-0",
      });

      const textNode = h("div", { class: "flex flex-col" }, [
        h(
          "div",
          {
            class: "font-semibold cursor-pointer hover:text-blue-600",
            onClick: () => router.push(`/products/edit/${row.id}`),
          },
          row.name
        ),
        h("span", { class: "text-xs text-gray-500" }, row.sku),
      ]);

      const tags = [];
      if (row.has_variant) {
        tags.push(
          h(
            NTag,
            { type: "info", size: "small", round: true },
            { default: () => `${row.variant_item.length} Varian` }
          )
        );
      }
      if (row.add_on_link_count > 0) {
        tags.push(
          h(
            NTag,
            { type: "success", size: "small", round: true },
            { default: () => `${row.add_on_link_count} Add On` }
          )
        );
      }

      const tagsNode = h("div", { class: "flex gap-1.5 mt-1" }, tags);

      return h("div", { class: "flex items-center" }, [
        imageNode,
        h("div", {}, [textNode, tagsNode]),
      ]);
    },
  },
  {
    title: "Harga",
    key: "price",
    render: (row) => `Rp ${Number(row.price).toLocaleString("id-ID")}`,
  },
  {
    title: "Kategori",
    key: "category",
    render: (row) => row.category?.name || "-",
  },
  {
    title: "Tanggal Diperbaharui",
    key: "updated_at",
    render: (row) => new Date(row.updated_at).toLocaleDateString("id-ID"),
  },
  {
    title: "Tindakan",
    key: "status",
    render(row) {
      return h(NSwitch, {
        value: row.status === "ACTIVE",
        onUpdateValue: (newStatus) => {
          productStore.changeItemStatus(row.id, newStatus);
        },
      });
    },
  },
];

const renderExpand = (rowData) => {
  if (!rowData.has_variant || rowData.variant_item.length === 0) {
    return h(
      "div",
      { class: "p-4 text-gray-500" },
      "Produk ini tidak memiliki varian."
    );
  }

  const variantColumns = [
    { title: "Nama Varian", key: "name" },
    { title: "SKU", key: "sku" },
    {
      title: "Harga",
      key: "price",
      render: (row) => `Rp ${Number(row.price).toLocaleString("id-ID")}`,
    },
  ];

  return h(NDataTable, {
    columns: variantColumns,
    data: rowData.variant_item,
    size: "small",
    bordered: false,
  });
};
</script>
