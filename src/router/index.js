import { createRouter, createWebHistory } from "vue-router";
import ProductIndexView from "../views/ProductIndexView.vue";
import ProductCreateView from "../views/ProductCreateView.vue";
import ProductEditView from "../views/ProductEditView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "products",
      component: ProductIndexView,
    },
    {
      path: "/products/create",
      name: "product-create",
      component: ProductCreateView,
    },
    {
      path: "/products/edit/:id",
      name: "product-edit",
      component: ProductEditView,
    },
  ],
});

export default router;
