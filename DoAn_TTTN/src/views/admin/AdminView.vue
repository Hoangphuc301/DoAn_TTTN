<template>
  <div class="admin-page">
    <aside class="admin-sidebar">
      <div class="sidebar-header">
        <div class="logo-placeholder">🧸</div>
        <h3>Admin Panel</h3>
      </div>
      <nav class="sidebar-nav">
        <ul>
          <li><router-link to="/admin" exact-active-class="active" class="nav-link-item">Bảng điều khiển</router-link></li>
          <li><router-link to="/admin/products" active-class="active" class="nav-link-item">Sản phẩm</router-link></li>
          <li><router-link to="/admin/orders" active-class="active" class="nav-link-item">Đơn hàng</router-link></li>
          <li><router-link to="/" class="nav-link-item">Về cửa hàng</router-link></li>
        </ul>
      </nav>
    </aside>

    <main class="admin-main">
      <div class="admin-topbar">
        <div>
          <h2 class="admin-title">Hệ thống quản lý cửa hàng thú bông</h2>
          <p class="admin-subtitle">Quản lý sản phẩm và đơn hàng</p>
        </div>
        <div class="admin-user">Quản trị viên</div>
      </div>

      <div class="dashboard-stats">
        <div class="stat-card">
          <div class="stat-icon">📦</div>
          <div class="stat-content">
            <h4>Tổng sản phẩm</h4>
            <p>{{ totalProducts }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🛒</div>
          <div class="stat-content">
            <h4>Tổng đơn hàng</h4>
            <p>{{ totalOrders }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-content">
            <h4>Doanh thu</h4>
            <p>{{ totalRevenue.toLocaleString() }}đ</p>
          </div>
        </div>
      </div>

      <div class="router-container">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "../../api/axios";

const totalProducts = ref(0);
const totalOrders = ref(0);
const totalRevenue = ref(0);

const loadDashboard = async () => {
  try {
    const productRes = await axios.get("/products");
    totalProducts.value = productRes.data.length;
    const orderRes = await axios.get("/orders");
    const validOrders = orderRes.data.filter(order => order.status !== "cancelled");
    totalOrders.value = validOrders.length;
    totalRevenue.value = validOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  } catch (error) {
    console.error("Lỗi dashboard:", error);
  }
};

onMounted(() => { loadDashboard(); });
</script>

<style scoped>
.admin-page { display: flex; min-height: 100vh; background: #f4f7f6; }
.admin-sidebar { width: 260px; background: #2c3e50; color: white; display: flex; flex-direction: column; position: fixed; top: 0; left: 0; bottom: 0; }
.sidebar-header { padding: 25px 20px; text-align: center; border-bottom: 1px solid #34495e; }
.logo-placeholder { font-size: 42px; margin-bottom: 10px; }
.sidebar-header h3 { font-size: 1.3rem; font-weight: 700; }
.sidebar-nav { flex: 1; padding: 20px 0; }
.sidebar-nav ul { list-style: none; padding: 0; margin: 0; }
.nav-link-item { display: block; padding: 15px 25px; color: #bdc3c7; text-decoration: none; transition: 0.3s; font-weight: 500; }
.nav-link-item:hover { background: #34495e; color: white; }
.active { background: #3498db !important; color: white !important; border-left: 4px solid #fff; }
.admin-main { flex: 1; margin-left: 260px; padding: 30px; overflow-y: auto; }
.admin-topbar { background: white; padding: 22px 28px; border-radius: 16px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.admin-title { font-size: 1.6rem; color: #2c3e50; margin-bottom: 5px; }
.admin-subtitle { color: #7f8c8d; font-size: 0.95rem; }
.admin-user { background: #3498db; color: white; padding: 10px 18px; border-radius: 30px; font-weight: 600; }
.dashboard-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 30px; }
.stat-card { background: white; padding: 25px; border-radius: 16px; display: flex; align-items: center; gap: 18px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); transition: 0.3s; }
.stat-card:hover { transform: translateY(-4px); }
.stat-icon { width: 65px; height: 65px; border-radius: 16px; background: #ecf5ff; display: flex; justify-content: center; align-items: center; font-size: 30px; }
.stat-content h4 { color: #7f8c8d; font-size: 0.95rem; margin-bottom: 8px; }
.stat-content p { color: #2c3e50; font-size: 1.7rem; font-weight: bold; }
.router-container { background: transparent; }
@media (max-width: 768px) { .admin-sidebar { width: 220px; } .admin-main { margin-left: 220px; padding: 20px; } .dashboard-stats { grid-template-columns: 1fr; } }
</style>