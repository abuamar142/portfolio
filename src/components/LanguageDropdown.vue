<template>
  <div class="flex items-center gap-3.5">
    <button
      v-for="lang in LANGUAGES"
      :key="lang"
      type="button"
      class="label flex min-h-11 items-center px-1.5 transition-colors"
      :class="locale === lang ? 'text-base-content underline underline-offset-4 decoration-1' : 'text-ink-4 hover:text-voltage-ink'"
      :aria-current="locale === lang ? 'true' : undefined"
      @click="switchLanguage(lang)"
    >
      {{ lang.toUpperCase() }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { LANGUAGES, saveLanguage } from '@/lib/language'

const { locale } = useI18n()

function switchLanguage(lang: (typeof LANGUAGES)[number]) {
  locale.value = lang
  saveLanguage(lang)
}
</script>
