<template>
  <section id="about" class="section">
    <div class="wrap">
      <div class="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        <SectionHeader
          :title="$t('headings.about')"
          :index="'01'"
          :kicker="$t('navigation.about')"
        />

        <!-- Top padding lines the first line up with the title beside it. -->
        <div class="min-w-0 lg:pt-12">
          <p class="lead max-w-[62ch]">{{ aboutBody }}</p>

          <div v-if="identity" class="mt-8">
            <BaseButton variant="outline" size="sm" :href="`mailto:${identity.email}`">
              <Mail class="size-4 shrink-0" aria-hidden="true" />
              {{ identity.email }}
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Mail } from 'lucide-vue-next'
import { useIdentity } from '@/composables/useIdentity'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const { locale } = useI18n()
const { identity } = useIdentity()

/** About body from CMS, in the active locale. */
const aboutBody = computed(() =>
  locale.value === 'id' ? (identity.value?.about_id ?? '') : (identity.value?.about_en ?? ''),
)
</script>
