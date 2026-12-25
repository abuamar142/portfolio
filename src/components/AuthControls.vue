<template>
  <div v-if="isAuthenticated" class="dropdown dropdown-end">
    <div tabindex="0" role="button" class="btn btn-ghost btn-circle avatar placeholder">
      <div class="bg-neutral text-neutral-content w-10 h-10 flex items-center justify-center">
        <span class="text-sm leading-none">{{ userInitial }}</span>
      </div>
    </div>
    <ul tabindex="0" class="menu menu-sm dropdown-content bg-base-200 border border-base-300 z-10 w-52 p-2 shadow-lg mt-2">
      <li class="menu-title">{{ user?.display_name || user?.username }}</li>
      <li><button type="button" @click="handleLogout"><LogOut :size="14" /> {{ $t('auth.logout') }}</button></li>
    </ul>
  </div>
  <!-- Quiet on purpose: visitors come to read, only the owner signs in. -->
  <button v-else @click="openAuth()" class="btn btn-ghost btn-sm min-h-11">
    {{ $t('auth.signIn') }}
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { LogOut } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'

const { t } = useI18n()
const toast = useToast()
const { user, isAuthenticated, openAuth, logout } = useAuth()

const userInitial = computed(() => {
  const name = user.value?.display_name || user.value?.username || ''
  return name.charAt(0).toUpperCase() || '?'
})

function handleLogout() {
  logout()
  toast.info(t('auth.loggedOutToast'))
}
</script>
