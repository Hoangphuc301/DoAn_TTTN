import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // Import router vừa tạo
import './style.css'

const app = createApp(App)
app.use(router) // Sử dụng router
app.mount('#app')