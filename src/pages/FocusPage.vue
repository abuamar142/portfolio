<template>
  <PageShell id="focus" :title="t('focus.title')" :lead="t('focus.dek')">
    <div class="flex flex-col gap-8">
      <div
        ref="stageRef"
        class="stage"
        :class="{ 'is-fallback': fallback }"
      >
        <header class="flex flex-wrap items-center justify-between gap-x-2 gap-y-4">
          <SegmentedTabs
            :model-value="mode"
            :options="modeOptions"
            :legend="t('focus.tabs.label')"
            @update:model-value="select"
          />
          <button
            type="button"
            class="btn btn-sm btn-outline"
            :aria-label="expanded ? t('focus.common.exitFullscreen') : t('focus.common.enterFullscreen')"
            :aria-pressed="expanded"
            @click="expanded ? exit() : enter()"
          >
            <Minimize2 v-if="expanded" class="size-4" aria-hidden="true" />
            <Maximize2 v-else class="size-4" aria-hidden="true" />
          </button>
        </header>

        <p
          v-if="noticeKey"
          role="status"
          class="data flex items-start gap-3 border border-base-300 bg-base-200 px-4 py-3 text-sm"
        >
          <span class="flex-1">{{ t(noticeKey) }}</span>
          <button
            type="button"
            class="notice-dismiss"
            :aria-label="t('focus.common.dismiss')"
            @click="focusSession.dismissNotice()"
          >
            <X class="size-4" aria-hidden="true" />
          </button>
        </p>

        <div class="stage-body">
          <ClockPanel v-if="mode === 'clock'" :now="now" />
          <TimerPanel v-else-if="mode === 'timer'" :now="now" />
          <StopwatchPanel v-else-if="mode === 'stopwatch'" :now="now" />
          <PomodoroPanel v-else :now="now" />
        </div>
      </div>

      <p class="data text-xs text-ink-4">{{ t('focus.storageNote') }}</p>
    </div>
  </PageShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { Maximize2, Minimize2, X } from 'lucide-vue-next'
import { FOCUS_MODES, type FocusMode } from '@/lib/focus/store'
import { formatDuration } from '@/lib/focus/format'
import { isCountdownRunning, remainingAt } from '@/lib/focus/countdown'
import { notifyHidden } from '@/lib/focus/notify'
import { focusSession, initFocusSession } from '@/composables/useFocusSession'
import { useFocusFullscreen } from '@/composables/useFocusFullscreen'
import { usePageSeo } from '@/composables/usePageSeo'
import PageShell from '@/components/layout/PageShell.vue'
import SegmentedTabs from '@/components/focus/SegmentedTabs.vue'
import ClockPanel from '@/components/focus/ClockPanel.vue'
import TimerPanel from '@/components/focus/TimerPanel.vue'
import StopwatchPanel from '@/components/focus/StopwatchPanel.vue'
import PomodoroPanel from '@/components/focus/PomodoroPanel.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const { snapshot, now, noticeKey } = focusSession

const stageRef = ref<HTMLDivElement | null>(null)
const { native, fallback, enter, exit } = useFocusFullscreen(stageRef)
const expanded = computed(() => native.value || fallback.value)

const mode = computed(() => snapshot.mode)

const modeOptions = computed(() =>
  FOCUS_MODES.map((value) => ({ value, label: t(`focus.tabs.${value}`) })),
)

function toMode(value: unknown): FocusMode | null {
  return typeof value === 'string' && FOCUS_MODES.includes(value as FocusMode)
    ? (value as FocusMode)
    : null
}

function select(value: string): void {
  const next = toMode(value)
  if (!next || next === snapshot.mode) return
  focusSession.setMode(next)
  void router.replace({ query: { ...route.query, mode: next } })
}

// A mode can be linked (`?mode=pomodoro`), also while this page is already open.
watch(
  () => route.query.mode,
  (value) => {
    const parsed = toMode(value)
    if (parsed && parsed !== snapshot.mode) focusSession.setMode(parsed)
  },
)

onMounted(() => {
  initFocusSession()
  const fromQuery = toMode(route.query.mode)
  if (fromQuery && fromQuery !== snapshot.mode) focusSession.setMode(fromQuery)
})

// The tab title shows the time left. Written directly: going through
// `usePageSeo` would rewrite og:title and the og:image URL every second.
watchEffect(() => {
  if (typeof document === 'undefined') return

  // Same suffix as the titleTemplate in App.vue.
  const base = `${t('head.focus.title')} | Abu Amar`
  const running = [snapshot.timer, snapshot.pomodoro.countdown].find(isCountdownRunning)
  document.title = running
    ? `${formatDuration(remainingAt(running, now.value))} · ${base}`
    : base
})

watch(noticeKey, (key) => {
  if (key) notifyHidden(t('focus.title'), t(key))
})

usePageSeo({
  title: computed(() => t('head.focus.title')),
  description: computed(() => t('head.focus.dek')),
  ogLabel: 'Tools',
  breadcrumbs: [{ name: t('navigation.explore'), path: '/explore' }],
})
</script>

<style scoped>
.stage {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-height: 0;
}

.stage-body {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* In fullscreen the body fills the screen, so the block does not jump between
   tabs. It grows with a taller panel and only the stage scrolls. */
.stage:fullscreen .stage-body,
.stage.is-fallback .stage-body {
  flex: 1 0 auto;
  justify-content: safe center;
}

.stage:fullscreen {
  padding: 1.5rem;
  background: var(--color-base-100);
  overflow-y: auto;
}

/* Browsers without the fullscreen API: cover the page instead. */
.stage.is-fallback {
  position: fixed;
  inset: 0;
  z-index: 200;
  height: 100dvh;
  padding: 1.5rem;
  background: var(--color-base-100);
  overflow-y: auto;
}

.stage:fullscreen,
.stage.is-fallback {
  align-items: center;
}

.stage:fullscreen > *,
.stage.is-fallback > * {
  width: 100%;
  max-width: 60rem;
}

.notice-dismiss {
  display: inline-grid;
  place-items: center;
  color: var(--color-ink-4);
  cursor: pointer;
}

.notice-dismiss:hover {
  color: var(--color-base-content);
}

.notice-dismiss:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
