<template>
  <div class="admin-content">
    <header class="admin-header">
      <div class="header-title"><h2>Quản lý sản phẩm gấu bông</h2></div>
      <div class="header-actions">
        <input type="text" v-model="searchQuery" placeholder="Tìm kiếm sản phẩm..." class="admin-search" />
        <button class="btn-add" @click="openAddModal"><span class="plus-icon"></span> Thêm mới</button>
      </div>
    </header>

    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Sản phẩm</th>
            <th>Giá</th>
            <th>Số lượng</th>
            <th>Hình ảnh</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(p, index) in filteredProducts" :key="p.id">
            <td>{{ index + 1 }}</td>
            <td class="font-bold">{{ p.name }}</td>
            <td class="text-green">{{ Number(p.price).toLocaleString() }}đ</td>
            <td><span :class="['badge', p.stock > 0 ? 'bg-success' : 'bg-danger']">{{ p.stock }}</span></td>
            <td><img :src="formatImageUrl(p.imageUrl)" class="img-thumb" alt="product" /></td>
            <td>
              <div class="flex-gap">
                <button class="btn-edit" @click="editProduct(p)">Sửa</button>
                <button class="btn-delete" @click="deleteProduct(p.id)">Xóa</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <transition name="modal-fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-window">
          <div class="modal-header">
            <h3>{{ isEditing ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới" }}</h3>
            <button class="close-btn" @click="closeModal">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Tên sản phẩm</label>
              <input v-model="form.name" type="text" placeholder="Nhập tên sản phẩm..." />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Giá</label>
                <input v-model="form.price" type="number" />
              </div>
              <div class="form-group">
                <label>Số lượng kho</label>
                <input v-model="form.stock" type="number" />
              </div>
            </div>
            <div class="form-group">
              <label>Hình ảnh sản phẩm</label>
              <div class="upload-box" @click="$refs.fileInput.click()">
                <input type="file" ref="fileInput" hidden accept="image/*" @change="onFileSelected" />
                <div v-if="!form.imageUrl" class="upload-hint">                 
                  <p>Nhấp để chọn ảnh mới từ máy</p>
                </div>
                <img v-else :src="formatImageUrl(form.imageUrl)" class="upload-preview" />
              </div>
              <p v-if="form.imageUrl" class="text-sm text-center">Nhấp vào ảnh để thay đổi</p>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" @click="closeModal">Hủy</button>
            <button class="btn-save" @click="saveProduct">{{ isEditing ? "Lưu thay đổi" : "Thêm sản phẩm" }}</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import api from "../../api/axios";

const products = ref([]);
const searchQuery = ref("");
const showModal = ref(false);
const isEditing = ref(false);
const form = ref({ id: null, name: "", price: "", stock: 10, imageUrl: "" });

const formatImageUrl = (url) => {
  if (!url) return 'https://via.placeholder.com/150';
  if (url.startsWith('data:') || url.startsWith('http')) return url;
  return `http://localhost:2602${url}`;
};

const loadProducts = async () => {
  try {
    const res = await api.get("/products");
    products.value = res.data;
  } catch (err) {
    console.error("Lỗi load dữ liệu:", err);
  }
};

const filteredProducts = computed(() => {
  const result = products.value.filter(p => 
    p.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
  return [...result].reverse();
});

const compressImage = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 500; 
        let width = img.width;
        let height = img.height;
        if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
    };
  });
};

const onFileSelected = async (event) => {
  const file = event.target.files[0];
  if (file) form.value.imageUrl = await compressImage(file);
};

const openAddModal = () => {
  isEditing.value = false;
  form.value = { id: null, name: "", price: "", stock: 10, imageUrl: "" };
  showModal.value = true;
};

const editProduct = (product) => {
  isEditing.value = true;
  form.value = { ...product };
  showModal.value = true;
};

const closeModal = () => (showModal.value = false);

const saveProduct = async () => {
  if (!form.value.name || !form.value.price) { alert("Vui lòng nhập tên và giá"); return; }
  try {
    if (isEditing.value) { await api.put(`/products/${form.value.id}`, form.value); }
    else { await api.post("/products", form.value); }
    loadProducts(); closeModal(); alert("Thành công");
  } catch (err) { alert("Lỗi: Server từ chối dữ liệu quá lớn hoặc sai định dạng"); }
};

const deleteProduct = async (id) => {
  if (confirm("Xóa sản phẩm này?")) { await api.delete(`/products/${id}`); loadProducts(); }
};

onMounted(loadProducts);
</script>

<style scoped>
.admin-content { padding: 30px; background: #f4f7f9; min-height: 100vh; font-family: sans-serif; }
.admin-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
.admin-search { padding: 10px; border: 1px solid #ddd; border-radius: 8px; width: 250px; }
button { cursor: pointer; border-radius: 6px; font-weight: 600; padding: 8px 16px; border: none; }
.btn-add { background: #2ecc71; color: white; }
.btn-edit { background: #3498db; color: white; margin-right: 5px; }
.btn-delete { background: #e74c3c; color: white; }
.table-container { background: white; border-radius: 12px; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
.admin-table { width: 100%; border-collapse: collapse; }
.admin-table th, td { padding: 15px; text-align: left; border-bottom: 1px solid #eee; }
.img-thumb { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; background: #f9f9f9; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 100; }
.modal-window { background: white; width: 450px; border-radius: 12px; padding: 20px; }
.modal-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
.form-group { display: flex; flex-direction: column; gap: 5px; margin-bottom: 15px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
input { padding: 10px; border: 1px solid #ddd; border-radius: 6px; }
.upload-box { border: 2px dashed #ccc; height: 120px; display: flex; justify-content: center; align-items: center; cursor: pointer; }
.upload-preview { height: 100%; width: 100%; object-fit: contain; }
.modal-footer { display: flex; gap: 10px; margin-top: 20px; }
.btn-save { background: #3498db; color: white; flex: 2; }
.btn-cancel { background: #95a5a6; color: white; flex: 1; }
.badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
.bg-success { background: #d4edda; color: #155724; }
.bg-danger { background: #f8d7da; color: #721c24; }
.font-bold { font-weight: bold; }
.text-green { color: #27ae60; }
.flex-gap { display: flex; gap: 5px; }
</style>