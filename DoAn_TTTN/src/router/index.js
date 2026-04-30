import { createRouter, createWebHistory } from 'vue-router'
import UserView from '../views/user/UserView.vue'
import AdminView from '../views/admin/AdminView.vue'
import Home from '../views/user/Home.vue'
import Cart from '../views/user/Cart.vue'
import ProductManagement from '../views/admin/ProductManagement.vue'
import Dashboard from '../views/admin/Dashboard.vue'
import OrderManagement from '../views/admin/OrderManagement.vue';

const routes = [
  {
    path: '/',
    component: UserView,
    children: [
      { path: '', name: 'Home', component: Home },
      { path: 'cart', name: 'Cart', component: Cart }
    ]
  },
  {
    path: '/admin',
    component: AdminView,
    children: [
      { path: '', name: 'Dashboard', component: Dashboard },
      { path: 'products', name: 'ProductManagement', component: ProductManagement },
      { path: 'orders', name: 'OrderManagement', component: OrderManagement }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router