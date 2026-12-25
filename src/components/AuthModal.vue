<template>
  <BaseModal
    :open="show"
    :close-label="$t('common.close')"
    labelled-by="auth-modal-title"
    @close="$emit('close')"
  >
    <h2 id="auth-modal-title" class="font-bold text-lg mb-4">
          {{ mode === 'login' ? $t('auth.signIn') : $t('auth.createAccount') }}
        </h2>

        <form @submit.prevent="handleSubmit" class="space-y-3">
          <div v-if="mode === 'register'">
            <label for="auth-display-name" class="label"><span class="label-text">{{ $t('auth.displayName') }}</span></label>
            <input id="auth-display-name" v-model="form.display_name" type="text" autocomplete="name" class="input input-bordered w-full" :placeholder="$t('auth.namePlaceholder')" />
          </div>

          <div>
            <label for="auth-identifier" class="label"><span class="label-text">{{ mode === 'login' ? $t('auth.emailOrUsername') : $t('auth.email') }}</span></label>
            <input id="auth-identifier" v-model="form.identifier" :type="mode === 'register' ? 'email' : 'text'" autocomplete="username" autocapitalize="none" spellcheck="false" required class="input input-bordered w-full" :placeholder="mode === 'login' ? $t('auth.identifierPlaceholderLogin') : $t('auth.identifierPlaceholderRegister')" />
          </div>

          <div v-if="mode === 'register'">
            <label for="auth-username" class="label"><span class="label-text">{{ $t('auth.usernameLabel') }}</span></label>
            <input id="auth-username" v-model="form.username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" class="input input-bordered w-full" :placeholder="$t('auth.usernamePlaceholder')" />
          </div>

          <div>
            <label for="auth-password" class="label"><span class="label-text">{{ $t('auth.password') }}</span></label>
            <input id="auth-password" v-model="form.password" type="password" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" required minlength="8" class="input input-bordered w-full" placeholder="••••••••" />
          </div>

          <p v-if="error" class="text-sm text-error">{{ error }}</p>

          <BaseButton
            type="submit"
            variant="primary"
            full-width
            :loading="loading"
            :loading-label="$t('auth.loading')"
          >
            {{ mode === 'login' ? $t('auth.signIn') : $t('auth.createAccount') }}
          </BaseButton>
        </form>

        <p class="mt-3 text-center text-sm">
          {{ mode === 'login' ? $t('auth.noAccount') : $t('auth.haveAccount') }}
          <button @click="toggleMode" class="link link-primary auth-toggle">
            {{ mode === 'login' ? $t('auth.signUp') : $t('auth.signIn') }}
          </button>
        </p>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { isAxiosError } from 'axios'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { setTokens, useAuth } from '@/composables/useAuth'
import { authClient } from '@/services/client'
import { useToast } from '@/composables/useToast'

defineProps<{ show: boolean }>()
const emit = defineEmits<{ close: []; authenticated: [] }>()

const { t } = useI18n()
const { storeUser } = useAuth()
const toast = useToast()
const mode = ref<'login' | 'register'>('login')
const loading = ref(false)
const error = ref('')

const form = reactive({
  identifier: '',
  username: '',
  password: '',
  display_name: '',
})

function toggleMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
  error.value = ''
}

async function login() {
  const { data } = await authClient.post('/auth/login', {
    identifier: form.identifier,
    password: form.password,
  })
  if (data.data?.access_token) {
    setTokens(data.data.access_token, data.data.refresh_token || '')
    // Login doesn't return user — fetch it from /me
    const { data: meData } = await authClient.get('/auth/me', {
      headers: { Authorization: `Bearer ${data.data.access_token}` },
    })
    if (meData.data) {
      storeUser(meData.data)
    }
    // The dialog stays mounted: without this the password is still filled in
    // for whoever opens it after a logout.
    form.password = ''
    toast.success(mode.value === 'register' ? t('auth.createdToast') : t('auth.welcomeToast'))
    emit('authenticated')
    emit('close')
  }
}

async function handleSubmit() {
  loading.value = true
  error.value = ''

  try {
    if (mode.value === 'register') {
      await authClient.post('/auth/register', {
        email: form.identifier,
        username: form.username,
        password: form.password,
        display_name: form.display_name,
      })
    }
    // Register returns no token, so both modes end in a login.
    await login()
  } catch (e: unknown) {
    const data = isAxiosError(e) ? e.response?.data : undefined
    const raw = data?.error?.details || data?.message || ''
    error.value = /invalid email\/username or password/i.test(raw)
      ? t('auth.errorCredentials')
      : raw || t('auth.somethingWrong')
    toast.error(error.value)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* The toggle sits mid-sentence, so it cannot gain height without pushing the
   paragraph apart. A pseudo-element grows the touch hit area instead (WCAG 2.5.8). */
@media (pointer: coarse) {
  .auth-toggle {
    position: relative;
  }
  .auth-toggle::after {
    content: '';
    position: absolute;
    inset: -0.6rem -0.4rem;
  }
}
</style>
