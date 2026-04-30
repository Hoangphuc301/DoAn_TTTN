<template>
  <!-- <div class="admin-content">
    <header class="admin-header">
      <h2 class="page-title">Bảng điều khiển</h2>
    </header>

    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Tổng sản phẩm</span>
        <p class="stat-number">{{ totalProducts }}</p>
      </div>

      <div class="stat-card">
        <span class="stat-label">Tổng đơn hàng</span>
        <p class="stat-number">{{ totalOrders }}</p>
      </div>

      <div class="stat-card">
        <span class="stat-label">Doanh thu</span>
        <p class="stat-number primary-color">
          {{ totalRevenue.toLocaleString() }}đ
        </p>
      </div>
    </div>
  </div> -->
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../../api/axios";

const totalProducts = ref(0);
const totalOrders = ref(0);
const totalRevenue = ref(0);

const loadDashboard = async () => {
  try {
    const [productRes, orderRes] = await Promise.all([
      api.get("/products"),
      api.get("/orders"),
    ]);

    totalProducts.value = productRes.data.length;
    totalOrders.value = orderRes.data.length;

    totalRevenue.value = orderRes.data.reduce(
      (sum, order) => sum + Number(order.totalAmount || 0),
      0
    );
  } catch (error) {
    console.error("Lỗi tải dashboard:", error);
  }
};

onMounted(() => {
  loadDashboard();
});
</script>

<style scoped>
.admin-content {
  padding: 30px;
}

.page-title {
  color: #2c3e50 !important;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.admin-header {
  background: white;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.stat-card {
  background: white;
  padding: 30px 20px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.stat-label {
  display: block;
  color: #7f8c8d !important;
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 10px;
  text-transform: uppercase;
}

.stat-number {
  color: #3498db !important;
  font-size: 2.2rem;
  font-weight: 800;
  margin: 0;
}

.primary-color {
  color: #27ae60 !important;
}
</style>