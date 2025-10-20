<template>
  <div class="max-w-4xl mx-auto">
    <div class="flex items-center gap-4 mb-6">
      <n-button text @click="$router.back()">
        <svg
          class="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          ></path>
        </svg>
      </n-button>
      <h1 class="text-2xl font-bold">
        {{ isUpdate ? "Update Produk" : "Tambah Barang Baru" }}
      </h1>
    </div>

    <n-form ref="formRef" :model="formValue" :rules="rules">
      <n-card title="Info Barang" class="mb-6">
        <n-form-item label="Nama Barang" path="item_name">
          <n-input
            v-model:value="formValue.item_name"
            placeholder="Contoh: Ayam Goreng"
          />
        </n-form-item>
        <n-form-item label="Deskripsi Barang" path="description">
          <n-input
            v-model:value="formValue.description"
            type="textarea"
            placeholder="Ini adalah deskripsi produk..."
          />
        </n-form-item>
      </n-card>

      <n-card title="Organisasi Barang" class="mb-6">
        <div class="grid grid-cols-2 gap-6">
          <n-form-item label="Kategori Barang" path="category_id">
            <n-select
              v-model:value="formValue.category_id"
              :options="categoryOptions"
              placeholder="Contoh: Makanan, Handphone"
            />
          </n-form-item>
          <n-form-item label="Foto Barang" path="image">
            <n-upload
              action="#"
              :default-upload="false"
              @change="handleImageUpload"
              list-type="image-card"
              :max="1"
            >
              Unggah Foto
            </n-upload>
          </n-form-item>
        </div>
      </n-card>

      <div class="grid grid-cols-2 gap-6 mb-6">
        <n-card title="Harga">
          <n-form-item label="Harga" path="price">
            <n-input-number
              v-model:value="formValue.price"
              placeholder="Rp 0"
              class="w-full"
            >
              <template #prefix>Rp</template>
            </n-input-number>
          </n-form-item>
        </n-card>
        <n-card title="Detail Barang">
          <n-form-item label="Kode Barang (SKU)" path="sku_code">
            <n-input
              v-model:value="formValue.sku_code"
              placeholder="Contoh: AG001"
            />
          </n-form-item>
          <n-form-item label="Unit Barang" path="unit">
            <n-input
              v-model:value="formValue.unit"
              placeholder="Contoh: kg, pcs, unit"
            />
          </n-form-item>
        </n-card>
      </div>

      <n-card title="Add On" class="mb-6">
        <template #header-extra
          >Limit Penambahan Add On ({{ formValue.addons.length }}/5)</template
        >
        <div class="flex items-center gap-4 mb-4">
          <n-select
            v-model:value="selectedAddon"
            :options="availableAddons"
            placeholder="Pilih Add On"
            class="flex-grow"
            :disabled="isAddonLimitReached"
          />
          <n-button
            @click="addAddon"
            :disabled="!selectedAddon || isAddonLimitReached"
            >+</n-button
          >
        </div>
        <div v-if="formValue.addons.length > 0" class="space-y-2">
          <div
            v-for="(addon, index) in formValue.addons"
            :key="index"
            class="flex items-center justify-between p-2 border rounded-md"
          >
            <div class="flex flex-col">
              <div class="flex gap-4">
                <span>{{ addon.name }}</span>
                <div>
                  <span
                    v-if="addon.is_active"
                    class="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800"
                  >
                    Aktif
                  </span>

                  <span
                    v-else
                    class="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600"
                  >
                    Tidak Aktif
                  </span>
                </div>
              </div>
              <div>
                <span class="text-xs text-gray-400"
                  >{{ addon.add_on_item_count }} Pilihan</span
                >
              </div>
            </div>
            <div class="flex items-center gap-4">
              <n-switch v-model:value="addon.active" />
              <n-button text type="error" @click="removeAddon(index)">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z"
                    clip-rule="evenodd"
                  ></path>
                </svg>
              </n-button>
            </div>
          </div>
        </div>
      </n-card>

      <div class="flex justify-between mt-8">
        <div>
          <n-button v-if="isUpdate" type="error" ghost @click="handleDelete"
            >Hapus Barang</n-button
          >
        </div>
        <div class="flex gap-4">
          <n-button @click="$router.back()">Batal</n-button>
          <n-button
            type="primary"
            @click="handleSave"
            :loading="productStore.loading"
            >Simpan</n-button
          >
        </div>
      </div>
    </n-form>
  </div>
</template>

<script setup>
import { ref, defineProps, computed, onMounted, watch } from "vue";
import {
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSelect,
  NButton,
  NCard,
  NUpload,
  NSwitch,
  useDialog,
} from "naive-ui";
import { useMessage } from "naive-ui";
import { useRouter } from "vue-router";
import { useProductStore } from "../../store/product";

const props = defineProps({ id: String });
const productStore = useProductStore();
const message = useMessage();
const dialog = useDialog();

const router = useRouter();

const isUpdate = computed(() => !!props.id);
const formRef = ref(null);
const formValue = ref({
  item_name: "",
  description: "",
  category_id: null,
  image: null,
  price: null,
  sku_code: "",
  unit: "",
  addons: [],
});

const categoryOptions = computed(() =>
  productStore.categories.map((cat) => ({
    label: cat.name,
    value: cat.id,
  }))
);
const allAddonsOptions = computed(() =>
  productStore.addons.map((addon) => ({
    label: addon.name,
    value: addon.id,
  }))
);
const selectedAddon = ref(null);

// Rule validasi
const rules = {
  item_name: {
    required: true,
    message: "Nama barang wajib diisi",
    trigger: "blur",
  },
  category_id: {
    required: true,
    message: "Kategori wajib dipilih",
    // trigger: "change",
  },
  price: {
    type: "number",
    required: true,
    message: "Harga wajib diisi",
    trigger: "blur",
  },
  sku_code: { required: true, message: "SKU wajib diisi", trigger: "blur" },
  unit: { required: true, message: "Unit wajib diisi", trigger: "blur" },
};

onMounted(async () => {
  productStore.fetchCategories();
  productStore.fetchAddons();
  if (isUpdate.value) {
    productStore.fetchProductDetail(Number(props.id));
  }

  if (isUpdate.value) {
    const response = await productStore.fetchProducts();
    const data = await response.json();

    formValue.value.item_name = data.item_name;
    formValue.value.description = data.description;
    formValue.value.category_id = item.category.id;
    formValue.value.image = data.image;
    formValue.value.price = data.price;
    formValue.value.sku_code = `SKU-${data.id}`;
    formValue.value.unit = "pcs";
    formValue.value.addons = data.addons;
  }
});

watch(
  () => productStore.currentProduct,
  (item) => {
    if (item && isUpdate.value) {
      formValue.value.item_name = item.item_name;
      formValue.value.description = item.description;
      formValue.value.category_id = item.category_id;
      formValue.value.price = item.price;
      formValue.value.sku_code = item.sku_code;
      formValue.value.unit = item.unit || "";
      formValue.value.addons = item.addons || [];
    }
  }
);

// AddOn
const isAddonLimitReached = computed(() => formValue.value.addons.length >= 5);
const availableAddons = computed(() => {
  const addedId = formValue.value.addons.map((a) => a.id);
  return allAddonsOptions.value.map((opt) => ({
    ...opt,
    disabled: addedId.includes(opt.value) || isAddonLimitReached.value,
  }));
});

function addAddon() {
  if (selectedAddon.value && !isAddonLimitReached.value) {
    const addonData = productStore.addons.find(
      (a) => a.id === selectedAddon.value
    );
    if (addonData) {
      formValue.value.addons.push({
        id: addonData.id,
        name: addonData.name,
        is_active: addonData.is_active,
        add_on_item_count: addonData.add_on_item_count || 1,
        flag: "A",
        // Flag 'A' untuk produk baru
      });
    }
    selectedAddon.value = null;
  }
}

function removeAddon(index) {
  formValue.value.addons.splice(index, 1);
  // Flag 'D' untuk produk yang dihapus
}

function handleImageUpload(options) {
  formValue.value.image = options.file.file;
}

function handleSave(e) {
  e.preventDefault();
  formRef.value?.validate(async (errors) => {
    if (!errors) {
      const payload = {
        item_name: formValue.value.item_name,
        description: formValue.value.description,
        category_id: formValue.value.category_id,
        image: formValue.value.image,
        price: formValue.value.price,
        sku_code: formValue.value.sku_code,
        unit: formValue.value.unit,
        addons: formValue.value.addons,
      };

      if (isUpdate.value) {
        payload.item_id = Number(props.id);
        await productStore.updateProduct(payload);
      } else {
        await productStore.addProduct(payload);
      }

      if (productStore.isApiSuccess) {
        message.success(
          `Produk berhasil ${isUpdate.value ? "diperbarui" : "ditambahkan"}`
        );
      } else {
        message.error(
          productStore.apiMessage ||
            `Produk gagal ${isUpdate.value ? "diperbarui" : "ditambahkan"}`
        );
      }
    } else {
      message.error("Harap isi semua field yang wajib");
    }
  });
}

function handleDelete() {
  dialog.warning({
    title: "Konfirmasi Hapus",
    content: "Apakah Anda yakin ingin menghapus produk ini?",
    positiveText: "Ya, Hapus",
    negativeText: "Batal",
    onPositiveClick: async () => {
      await productStore.deleteProduct(Number(props.id));
      if (productStore.isApiSuccess) {
        message.success("Produk berhasil dihapus");
      } else {
        message.error(productStore.apiMessage || "Produk gagal dihapus");
      }
    },
  });
}
</script>
