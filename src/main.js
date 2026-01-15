import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './styles/main.css'

// 导入页面
import Home from './pages/Home.vue'
import Components from './pages/Components.vue'
import Products from './pages/Products.vue'
import About from './pages/About.vue'
import TreeTest from './components/TreeTest.vue'
import GanttTest from './pages/GanttTest.vue'
import ComponentsShowcase from './pages/ComponentsShowcase.vue'

const routes = [
    { path: '/', component: Home },
    { path: '/components', component: Components },
    { path: '/components-showcase', component: ComponentsShowcase },
    { path: '/products', component: Products },
    { path: '/about', component: About },
    { path: '/tree-test', component: TreeTest },
    { path: '/gantt-test', component: GanttTest }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

createApp(App).use(router).mount('#app')
