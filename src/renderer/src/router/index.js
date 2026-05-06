import { createRouter, createMemoryHistory } from 'vue-router'
import MainView from '../views/MainView.vue'
import SettingsView from '../views/SettingsView.vue'

const routes = [
  { path: '/', component: MainView },
  { path: '/settings', component: SettingsView }
]

export default createRouter({
  history: createMemoryHistory(),
  routes
})
