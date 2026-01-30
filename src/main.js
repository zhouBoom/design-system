import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './styles/main.css'

// 导入页面
import Home from './pages/Home.vue'
import Components from './pages/Components.vue'
import Products from './pages/Products.vue'
import About from './pages/About.vue'
import GanttDemo from './pages/GanttDemo.vue'
import ComponentDemo from './pages/ComponentDemo.vue'
import GridTest from './pages/GridTest.vue'
import DragTest from './pages/DragTest.vue'

const routes = [
    { path: '/', component: Home },
    { path: '/components', component: Components },
    { path: '/products', component: Products },
    { path: '/about', component: About },
    { path: '/gantt', component: GanttDemo },
    { path: '/demo', component: ComponentDemo },
    { path: '/test', component: GridTest },
    { path: '/drag-test', component: DragTest }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

createApp(App).use(router).mount('#app')
