import { defineStore } from "pinia";
import { ref } from "vue";
import { useRouter } from "vue-router";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const AUTH_TOKEN = import.meta.env.VITE_API_AUTH_TOKEN;

const HEADERS = {
  "Content-Type": "application/json",
  Authorization: AUTH_TOKEN,
};

export const useProductStore = defineStore("product", () => {
  const router = useRouter();

  // State
  const products = ref([]);
  const currentProduct = ref(null);
  const categories = ref([]);
  const addons = ref([]);
  const loading = ref(false);
  const checkedProductKeys = ref([]);
  const isApiSuccess = ref(null);
  const apiMessage = ref("");
  const paginationInfo = ref({
    total_items: 0,
    current_page: 1,
    total_pages: 1,
    limit: 5,
  });
  const productCounts = ref({
    all: 0,
    active: 0,
    inactive: 0,
  });

  // Store Handler
  async function fetchCategories() {
    try {
      const response = await fetch(
        `${API_BASE_URL}/v1/management/product/item/category`,
        {
          method: "POST",
          headers: HEADERS,
        }
      );
      const data = await response.json();
      if (data.meta.code === 200) {
        categories.value = data.data;
      }
    } catch (error) {
      console.error("Gagal mengambil kategori:", error);
    }
  }

  async function fetchAddons() {
    try {
      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/addonlist`,
        {
          method: "POST",
          headers: HEADERS,
        }
      );
      const data = await response.json();
      if (data.meta.code === 200) {
        addons.value = data.data;
      }
    } catch (error) {
      console.error("Gagal mengambil addons:", error);
    }
  }

  async function fetchProducts({
    status = "all",
    search = "",
    page = 1,
    limit = 5,
  }) {
    loading.value = true;
    try {
      const payload = {
        page: page,
        limit: limit,
      };
      if (status !== "all") {
        payload.status = status;
      }
      if (search) {
        payload.search = search;
      }

      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/list`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();

      if (data.meta.code === 200) {
        products.value = data.data.data;

        paginationInfo.value = {
          total_items: data.data.total,
          current_page: data.data.current_page,
          total_pages: data.data.last_page,
          limit: data.data.per_page,
        };

        productCounts.value = {
          all: data.count_all,
          active: data.count_active,
          inactive: data.count_non_active,
        };
      }
    } catch (error) {
      console.error("Gagal mengambil list produk:", error);
    } finally {
      loading.value = false;
    }
  }

  async function fetchProductDetail(id) {
    loading.value = true;
    try {
      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/detail`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify({ item_id: id }),
        }
      );
      const data = await response.json();
      if (data.meta.code === 200) {
        currentProduct.value = data.data.item;
      }
    } catch (error) {
      console.error(`Gagal mengambil produk ${id}:`, error);
    } finally {
      loading.value = false;
    }
  }

  async function addProduct(productData) {
    loading.value = true;
    try {
      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/add`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify(productData),
        }
      );
      if (response.ok) {
        await fetchProducts();
        isApiSuccess.value = true;
        router.push("/");
      }
    } catch (error) {
      isApiSuccess.value = false;
      apiMessage.value = error?.meta?.message;

      console.error("Gagal menambahkan produk:", error);
    } finally {
      isApiSuccess.value = null;
      loading.value = false;
    }
  }

  async function updateProduct(productData) {
    loading.value = true;
    try {
      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/edit`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify(productData),
        }
      );
      if (response.ok) {
        await fetchProducts();
        isApiSuccess.value = true;
        router.push("/");
      }
    } catch (error) {
      isApiSuccess.value = false;
      apiMessage.value = error?.meta?.message;

      console.error(`Gagal mengubah produk:`, error);
    } finally {
      isApiSuccess.value = null;
      loading.value = false;
    }
  }

  async function deleteProduct(id) {
    loading.value = true;
    try {
      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/delete`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify({ item_id: id }),
        }
      );
      if (response.ok) {
        products.value = products?.value?.data?.data?.filter(
          (p) => p.id !== id
        );
        isApiSuccess.value = true;
        router.push("/");
      }
    } catch (error) {
      isApiSuccess.value = false;
      apiMessage.value = error?.meta?.message;

      console.error(`Gagal menghapus produk ${id}:`, error);
    } finally {
      isApiSuccess.value = null;
      loading.value = false;
    }
  }

  async function changeItemStatus(itemId, newStatus) {
    const statusString = newStatus ? "active" : "inactive";
    try {
      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/changeitemstatus`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify({
            id_barang: [itemId],
            status: statusString,
          }),
        }
      );
      if (response.ok) {
        isApiSuccess.value = true;
        const product = products.value.find((p) => p.id === itemId);
        if (product) {
          product.status = statusString;
        }
      }
    } catch (error) {
      isApiSuccess.value = false;
      apiMessage.value = error?.meta?.message || "Gagal mengubah status";
      console.error(`Gagal mengubah status produk ${itemId}:`, error);
    }
  }

  async function bulkUpdateStatus(itemIds, newStatus) {
    const statusString = newStatus ? "active" : "inactive";
    try {
      const response = await fetch(
        `${API_BASE_URL}/v2/management/product/item/changeitemstatus`,
        {
          method: "POST",
          headers: HEADERS,
          body: JSON.stringify({
            id_barang: itemIds,
            status: statusString,
          }),
        }
      );
      const data = await response.json();
      if (data.success) {
        isApiSuccess.value = true;
        products.value.forEach((product) => {
          if (itemIds.includes(product.id)) {
            product.status = statusString;
          }
        });
        checkedProductKeys.value = [];
      } else {
        isApiSuccess.value = false;
        apiMessage.value = data.meta?.message || "Gagal update status massal";
      }
    } catch (error) {
      isApiSuccess.value = false;
      apiMessage.value = "Terjadi kesalahan jaringan.";
      console.error("Gagal update status massal:", error);
    }
  }

  return {
    products,
    currentProduct,
    categories,
    addons,
    loading,
    checkedProductKeys,
    paginationInfo,
    isApiSuccess,
    apiMessage,
    productCounts,
    fetchProducts,
    fetchCategories,
    fetchAddons,
    fetchProductDetail,
    addProduct,
    updateProduct,
    deleteProduct,
    changeItemStatus,
    bulkUpdateStatus,
  };
});
