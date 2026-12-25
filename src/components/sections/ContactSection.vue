<template>
  <section id="contact" class="section">
    <div class="wrap">
      <SectionHeader
        :title="$t('headings.contact')"
        :index="'08'"
        :kicker="$t('navigation.contact')"
      />

      <ContactInvite />
    </div>
  </section>
</template>

<script setup lang="ts">
import ContactInvite from '@/components/sections/ContactInvite.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
</script>
