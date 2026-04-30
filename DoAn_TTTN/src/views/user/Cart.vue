<template>
  <div class="cart-page container-full">
    <h2>Giỏ hàng của bạn</h2>
    <div class="cart-empty">
      <p>Giỏ hàng đang trống. Hãy chọn cho mình một chú gấu bông thật đáng yêu nhé!</p>
      <router-link to="/" class="btn-back">Quay lại cửa hàng</router-link>
    </div>
  </div>
</template>

<script setup>

</script>

<style scoped>
  .cart-page { padding: 50px 20px; text-align: center; }
  .cart-empty { margin-top: 30px; }
  .btn-back { display: inline-block; margin-top: 20px; padding: 10px 20px; background-color: #4a90e2; color: white; text-decoration: none; border-radius: 5px;}
</style>