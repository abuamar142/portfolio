<template>
  <span class="chip" :class="{ 'chip-accent': accent }">#{{ tag }}</span>
</template>

<script setup lang="ts">
defineProps<{ tag: string; accent?: boolean }>()
</script>
