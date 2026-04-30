<template>
  <div class="management-container">
    <div class="header-actions">
      <h2>Quản lý đơn hàng</h2>
      <div class="stats-group">
        <div class="stats-mini">Tổng đơn hàng: {{ orders.length }}</div>
        <div class="stats-mini danger">Đơn đã hủy: {{ orders.filter(o => o.status === 'cancelled').length }}</div>
      </div>
    </div>

    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Khách hàng</th>
            <th>Sản phẩm</th>
            <th>Số lượng</th>
            <th>Đơn giá</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th>Cập nhật trạng thái</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id" class="table-row" @click="openOrderDetail(order)">
            <td>#{{ order.id }}</td>
            <td>
              <div class="customer-info">
                <strong>{{ order.customerName }}</strong>
                <span>{{ order.customerPhone }}</span>
              </div>
            </td>
            <td>{{ order.product?.name || 'Sản phẩm không tồn tại' }}</td>
            <td style="text-align:center">{{ order.quantity }}</td>
            <td class="price-cell">{{ Number(order.product?.price || 0).toLocaleString() }}đ</td>
            <td class="price-cell">{{ Number(order.totalAmount).toLocaleString() }}đ</td>
            <td><span :class="['status-badge', getStatusClass(order.status)]">{{ translateStatus(order.status) }}</span></td>
            <td @click.stop>
              <select v-model="order.status" @change="updateStatus(order)" class="status-select" :disabled="isFinished(order.status)">
                <option value="pending" :disabled="isOptionDisabled('pending', order.status)">Chờ xác nhận</option>
                <option value="shipped" :disabled="isOptionDisabled('shipped', order.status)">Đang giao</option>
                <option value="delivered" :disabled="isOptionDisabled('delivered', order.status)">Đã giao hàng</option>
                <option value="cancelled" :disabled="isOptionDisabled('cancelled', order.status)">Hủy đơn hàng</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="selectedOrder" class="modal-overlay" @click="closeModal">
      <div class="order-modal" @click.stop>
        <div class="modal-header">
          <h3>Chi tiết đơn hàng #{{ selectedOrder.id }}</h3>
          <button class="close-btn" @click="closeModal">✕</button>
        </div>
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item"><label>Khách hàng</label><p>{{ selectedOrder.customerName }}</p></div>
            <div class="detail-item"><label>Số điện thoại</label><p>{{ selectedOrder.customerPhone }}</p></div>
            <div class="detail-item"><label>Địa chỉ</label><p>{{ selectedOrder.customerAddress || 'Không có địa chỉ' }}</p></div>
            <div class="detail-item"><label>Ghi chú</label><p>{{ selectedOrder.note || 'Không có ghi chú' }}</p></div>
            <div class="detail-item"><label>Sản phẩm</label><p>{{ selectedOrder.product?.name }}</p></div>
            <div class="detail-item"><label>Số lượng</label><p>{{ selectedOrder.quantity }}</p></div>
            <div class="detail-item"><label>Đơn giá</label><p>{{ Number(selectedOrder.product?.price).toLocaleString() }}đ</p></div>
            <div class="detail-item"><label>Tổng tiền</label><p class="total-price">{{ Number(selectedOrder.totalAmount).toLocaleString() }}đ</p></div>
            <div class="detail-item"><label>Trạng thái</label><span :class="['status-badge', getStatusClass(selectedOrder.status)]">{{ translateStatus(selectedOrder.status) }}</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../../api/axios";

const orders = ref([]);
const selectedOrder = ref(null);
const statusOrder = { pending: 1, shipped: 2, delivered: 3, cancelled: 4 };

const loadOrders = async () => {
  try {
    const response = await api.get("/orders");
    orders.value = response.data;
  } catch (error) { console.error("Lỗi tải đơn hàng:", error); }
};

const openOrderDetail = (order) => { selectedOrder.value = order; };
const closeModal = () => { selectedOrder.value = null; };
const isFinished = (status) => status === "delivered" || status === "cancelled";

const isOptionDisabled = (optionValue, currentStatus) => {
  if (isFinished(currentStatus)) return true;
  if (optionValue === "cancelled") return currentStatus !== "pending";
  return statusOrder[optionValue] < statusOrder[currentStatus];
};

const updateStatus = async (order) => {
  const statusName = translateStatus(order.status);
  if (confirm(`Xác nhận chuyển đơn hàng #${order.id} sang "${statusName}"?`)) {
    try {
      await api.put(`/orders/${order.id}`, { status: order.status });
      alert("Cập nhật thành công");
      await loadOrders();
    } catch (error) {
      alert("Cập nhật thất bại");
      await loadOrders();
    }
  } else { await loadOrders(); }
};

const translateStatus = (status) => {
  const map = { pending: "Chờ xác nhận", shipped: "Đang giao", delivered: "Đã giao hàng", cancelled: "Đã hủy" };
  return map[status] || status;
};

const getStatusClass = (status) => ({
  "status-pending": status === "pending",
  "status-shipped": status === "shipped",
  "status-delivered": status === "delivered",
  "status-cancel": status === "cancelled",
});

onMounted(loadOrders);
</script>

<style scoped>
.management-container { padding: 30px; background: #f8f9fa; min-height: 100vh; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
.header-actions h2 { margin: 0; color: #2c3e50; }
.stats-group { display: flex; gap: 12px; }
.stats-mini { background: #3498db; color: white; padding: 10px 18px; border-radius: 30px; font-weight: 600; }
.stats-mini.danger { background: #e74c3c; }
.table-container { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
.admin-table { width: 100%; border-collapse: collapse; }
.admin-table th { background: #f1f3f5; padding: 16px; text-align: left; }
.admin-table td { padding: 16px; border-bottom: 1px solid #eee; }
.table-row { cursor: pointer; transition: 0.2s; }
.table-row:hover { background: #f8fbff; }
.customer-info { display: flex; flex-direction: column; }
.customer-info span { font-size: 0.85rem; color: #7f8c8d; }
.price-cell { color: #e74c3c; font-weight: bold; }
.status-badge { padding: 7px 14px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; }
.status-pending { background: #fff3cd; color: #856404; }
.status-shipped { background: #d1ecf1; color: #0c5460; }
.status-delivered { background: #d4edda; color: #155724; }
.status-cancel { background: #f8d7da; color: #721c24; }
.status-select { padding: 10px; border-radius: 8px; border: 1px solid #ddd; width: 160px; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; justify-content: center; align-items: center; z-index: 999; }
.order-modal { width: 700px; max-width: 95%; background: white; border-radius: 16px; overflow: hidden; }
.modal-header { background: #3498db; color: white; padding: 20px 25px; display: flex; justify-content: space-between; align-items: center; }
.close-btn { border: none; background: transparent; color: white; font-size: 22px; cursor: pointer; }
.modal-body { padding: 25px; }
.detail-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.detail-item label { display: block; margin-bottom: 6px; color: #7f8c8d; }
.detail-item p { margin: 0; font-weight: 600; color: #2c3e50; }
.total-price { color: #e74c3c !important; font-size: 1.2rem; }
</style>