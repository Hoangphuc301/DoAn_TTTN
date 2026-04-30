<template>
  <div class="user-page">
    <section class="hero-section">
      <div class="hero-content text-center">
        <h1>Thế Giới Thú Bông</h1>
        <p>Tìm kiếm người bạn đồng hành dễ thương nhất cho bạn</p>
        <input type="text" v-model="searchQuery" placeholder="Gấu Teddy, Thỏ Pinky..." class="search-bar" />
      </div>
    </section>

    <section class="product-section">
      <div class="section-header">
        <h2>Sản phẩm mới nhất</h2>
        <router-link to="#" class="view-all"><!-- Xem tất cả sản phẩm --></router-link>
      </div>

      <div class="product-grid">
        <div v-for="product in filteredProducts" :key="product.id" class="product-card" @click="openProductDetail(product)">
          <div class="img-container">
            <span class="badget-new">Mới</span>
            <img :src="product.imageUrl" alt="Product Image" />
          </div>
          <div class="product-info">
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-meta">
              <p class="product-price">{{ product.price.toLocaleString() }}đ</p>
              <button class="btn-buy" @click.stop="openOrderModal(product)">Mua ngay</button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredProducts.length === 0" class="no-result">Không tìm thấy thú bông nào tên "{{ searchQuery }}"</div>
    </section>

    <div v-if="showProductDetail" class="modal-overlay" @click="showProductDetail = false">
      <div class="product-detail-modal" @click.stop>
        <button class="close-btn detail-close" @click="showProductDetail = false">×</button>
        <div class="detail-image"><img :src="detailProduct.imageUrl" /></div>
        <div class="detail-content">
          <span class="detail-badge">Thú bông cao cấp</span>
          <h2>{{ detailProduct.name }}</h2>
          <p class="detail-price">{{ Number(detailProduct.price).toLocaleString() }}đ</p>
          <div class="detail-stock">
            <span>Số lượng tồn kho:</span>
            <strong>{{ detailProduct.stock || 0 }}</strong>
          </div>
          <div class="detail-description">
            <h4>Mô tả sản phẩm</h4>
            <p>{{ detailProduct.description || 'Thú bông siêu mềm mại, đáng yêu và phù hợp làm quà tặng.' }}</p>
          </div>
          <button class="btn-detail-buy" @click="buyFromDetail">Mua ngay</button>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <span>ĐẶT MUA {{ selectedProduct.name?.toUpperCase() }}</span>
          <button class="close-btn" @click="showModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="product-preview">
            <img :src="selectedProduct.imageUrl" />
            <div>
              <p class="p-name">{{ selectedProduct.name }}</p>
              <p class="p-price">{{ selectedProduct.price?.toLocaleString() }}đ</p>
            </div>
            <div class="quantity-selector">
              <label>Số lượng:</label>
              <div class="control-group">
                <button type="button" class="btn-qty" @click="decreaseQty" :disabled="orderQty <= 1">-</button>
                <input type="number" v-model.number="orderQty" class="input-qty" readonly>
                <button type="button" class="btn-qty" @click="increaseQty">+</button>
              </div>
            </div>
          </div>
          <div class="form-group">
            <input v-model="customerInfo.name" type="text" placeholder="Họ và tên" />
            <input v-model="customerInfo.phone" type="text" placeholder="Số điện thoại" />
            <input v-model="customerInfo.address" type="text" placeholder="Địa chỉ giao hàng" />
            <textarea v-model="customerInfo.note" placeholder="Ghi chú đơn hàng"></textarea>
          </div>
          <button class="btn-submit-order" @click="confirmOrder">ĐẶT HÀNG NGAY</button>
        </div>
      </div>
    </div>

    <footer class="simple-footer">
      <p>&copy; 2026 Shop Thú Bông Online. Liên hệ: 0123 456 789</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "../../api/axios";

const products = ref([]);
const searchQuery = ref("");
const showModal = ref(false);
const orderQty = ref(1);
const selectedProduct = ref({});
const showProductDetail = ref(false);
const detailProduct = ref({});
const customerInfo = ref({ name: "", phone: "", address: "", note: "" });

const loadProducts = async () => {
  try {
    const response = await axios.get("/products");
    products.value = response.data;
  } catch (error) {
    console.error("Lỗi load sản phẩm:", error);
    alert("Không thể tải sản phẩm");
  }
};

onMounted(() => { loadProducts(); });

const filteredProducts = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();
  return products.value.filter(product => product.name.toLowerCase().includes(query));
});

const openProductDetail = (product) => {
  detailProduct.value = product;
  showProductDetail.value = true;
};

const buyFromDetail = () => {
  showProductDetail.value = false;
  openOrderModal(detailProduct.value);
};

const openOrderModal = (product) => {
  selectedProduct.value = product;
  orderQty.value = 1;
  showModal.value = true;
};

const increaseQty = () => { orderQty.value++; };
const decreaseQty = () => { if (orderQty.value > 1) orderQty.value--; };

const confirmOrder = async () => {
  if (!customerInfo.value.name || !customerInfo.value.phone || !customerInfo.value.address) {
    return alert("Vui lòng nhập đầy đủ thông tin");
  }
  try {
    await axios.post("/orders", {
      productId: selectedProduct.value.id,
      quantity: orderQty.value,
      customerName: customerInfo.value.name,
      customerPhone: customerInfo.value.phone,
      customerAddress: customerInfo.value.address,
      note: customerInfo.value.note
    });
    alert("Đặt hàng thành công");
    showModal.value = false;
    customerInfo.value = { name: "", phone: "", address: "", note: "" };
  } catch (error) {
    console.error("Lỗi đặt hàng:", error);
    alert(error.response?.data?.message || "Đặt hàng thất bại");
  }
};
</script>

<style scoped>
.user-page { display: flex; flex-direction: column; gap: 30px; color: #333; }
.hero-section { background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%); padding: 60px 20px; text-align: center; }
.hero-content h1 { font-size: 2.8rem; margin-bottom: 10px; color: #2c3e50; font-weight: 700; }
.hero-content p { font-size: 1.2rem; color: #7f8c8d; margin-bottom: 45px; }
.search-bar { width: 100%; max-width: 600px; padding: 15px 25px; font-size: 1.1rem; border: 2px solid #ddd; border-radius: 30px; outline: none; }
.product-section { max-width: 1200px; margin: 0 auto; padding: 0 20px; width: 100%; }
.section-header { display: flex; justify-content: space-between; margin-bottom: 25px; }
.product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 25px; }
.product-card { background: white; border-radius: 14px; overflow: hidden; cursor: pointer; transition: 0.3s; box-shadow: 0 3px 10px rgba(0,0,0,0.06); }
.product-card:hover { transform: translateY(-6px); }
.img-container { height: 220px; background: #f9f9f9; position: relative; display: flex; justify-content: center; padding: 10px; }
.img-container img { height: 100%; object-fit: contain; }
.badget-new { position: absolute; top: 10px; right: 10px; background: #ff6b6b; color: white; padding: 4px 10px; border-radius: 20px; }
.product-info { padding: 16px; }
.product-name { min-height: 48px; }
.product-meta { display: flex; justify-content: space-between; align-items: center; }
.product-price { color: #e74c3c; font-weight: bold; }
.btn-buy, .btn-detail-buy, .btn-submit-order { border: none; background: #ff6b6b; color: white; cursor: pointer; transition: 0.3s; }
.btn-buy { padding: 8px 18px; border-radius: 20px; }
.btn-buy:hover, .btn-detail-buy:hover, .btn-submit-order:hover { background: #ee5253; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.55); display: flex; justify-content: center; align-items: center; z-index: 999; }
.close-btn { border: none; background: none; color: white; font-size: 30px; cursor: pointer; }
.product-detail-modal { width: 900px; max-width: 95%; background: white; border-radius: 20px; overflow: hidden; display: grid; grid-template-columns: 1fr 1fr; position: relative; }
.detail-image { background: #fff8f8; display: flex; justify-content: center; align-items: center; padding: 30px; }
.detail-image img { width: 100%; max-width: 350px; }
.detail-content { padding: 35px; display: flex; flex-direction: column; }
.detail-badge { background: #ffecec; color: #ff6b6b; width: fit-content; padding: 6px 14px; border-radius: 20px; margin-bottom: 15px; }
.detail-price { font-size: 2rem; color: #e74c3c; font-weight: bold; }
.detail-stock { background: #f8f9fa; padding: 14px; border-radius: 10px; margin: 20px 0; }
.detail-description p { color: #666; line-height: 1.7; }
.btn-detail-buy { margin-top: auto; padding: 15px; border-radius: 30px; }
.detail-close { position: absolute; top: 15px; right: 15px; background: #ff6b6b; width: 40px; height: 40px; border-radius: 50%; display: flex; justify-content: center; align-items: center; }
.modal-content { width: 95%; max-width: 520px; background: white; border-radius: 16px; overflow: hidden; }
.modal-header { background: #ff6b6b; color: white; padding: 15px 20px; display: flex; justify-content: space-between; }
.product-preview { display: flex; gap: 15px; padding: 20px; flex-wrap: wrap; }
.product-preview img { width: 90px; height: 90px; object-fit: cover; }
.quantity-selector { width: 100%; margin-top: 10px; }
.control-group { display: flex; }
.btn-qty { width: 32px; height: 32px; }
.input-qty { width: 45px; text-align: center; }
.form-group { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
.form-group input, .form-group textarea { padding: 12px; border: 1px solid #ddd; border-radius: 8px; }
.btn-submit-order { width: calc(100% - 40px); margin: 0 20px 20px; padding: 14px; border-radius: 30px; }
.no-result { text-align: center; padding: 60px; color: #999; }
.simple-footer { background: #f9f9f9; padding: 30px; text-align: center; color: #888; }
@media (max-width: 768px) { .product-detail-modal { grid-template-columns: 1fr; } }
</style>