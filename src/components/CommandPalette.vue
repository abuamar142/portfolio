<template>
  <BaseModal
    :open="open"
    box-class="max-w-2xl !p-0"
    labelled-by="cmdk-label"
    :close-label="$t('cmdk.close')"
    initial-focus="#cmdk-input"
    @close="$emit('close')"
  >
    <div class="flex flex-col">
      <h2 id="cmdk-label" class="sr-only">{{ $t('cmdk.dialogLabel') }}</h2>

      <!-- Right padding clears the dialog's own close button. -->
      <div class="flex min-h-15 items-center gap-3 border-b border-base-300 pl-4 pr-14">
        <SearchIcon class="size-4 shrink-0 text-ink-4" aria-hidden="true" />
        <input
          id="cmdk-input"
          v-model="query"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="cmdk-results"
          :aria-activedescendant="activeId"
          autocomplete="off"
          spellcheck="false"
          class="min-h-11 w-full bg-transparent font-sans text-sm text-base-content placeholder:text-ink-4 focus:outline-none"
          :placeholder="$t('cmdk.placeholder')"
          @keydown="onKeydown"
        />
      </div>

      <p v-if="failed.length" class="border-b border-base-300 px-4 py-2 font-mono text-[11px] text-warning">
        {{ $t('cmdk.partial', { sources: failed.join(', ') }) }}
      </p>

      <div id="cmdk-results" role="listbox" class="max-h-[60vh] overflow-y-auto overscroll-contain">
        <template v-if="commandMode">
          <p v-if="commands.length === 0" class="px-4 py-8 text-center text-sm text-ink-4">
            {{ $t('cmdk.noCommand', { query: commandQuery }) }}
          </p>
          <button
            v-for="(command, index) in commands"
            :id="`cmdk-cmd-${command.id}`"
            :key="command.id"
            type="button"
            role="option"
            :aria-selected="index === activeIndex"
            class="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors"
            :class="index === activeIndex ? 'bg-base-300' : 'hover:bg-base-200'"
            @click="runCommand(command)"
            @mousemove="activeIndex = index"
          >
            <Terminal
              class="mt-1 size-3.5 shrink-0"
              :class="index === activeIndex ? 'text-primary' : 'text-ink-4'"
              aria-hidden="true"
            />
            <span class="min-w-0">
              <span class="block truncate font-sans text-sm text-base-content">{{ command.label }}</span>
              <span class="mt-0.5 block truncate font-mono text-[11px] text-ink-4">{{ command.hint }}</span>
            </span>
          </button>
        </template>

        <p v-else-if="!query.trim()" class="px-4 py-8 text-center text-sm text-ink-4">
          {{ $t('cmdk.hint') }}
        </p>

        <p v-else-if="loading && hits.length === 0" class="px-4 py-8 text-center text-sm text-ink-4">
          {{ $t('cmdk.searching') }}
        </p>

        <p v-else-if="hits.length === 0" class="px-4 py-8 text-center text-sm text-ink-4">
          {{ $t('cmdk.empty', { query }) }}
        </p>

        <template v-else>
          <div v-for="group in groups" :key="group.kind">
            <p class="label px-4 pb-1 pt-4">
              {{ $t(`cmdk.kinds.${group.kind}`) }} · {{ group.hits.length }}
            </p>
            <button
              v-for="hit in group.hits"
              :id="`cmdk-${hit.id}`"
              :key="hit.id"
              type="button"
              role="option"
              :aria-selected="isActive(hit)"
              class="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors"
              :class="isActive(hit) ? 'bg-base-300' : 'hover:bg-base-200'"
              @click="choose(hit)"
              @mousemove="activeIndex = hits.indexOf(hit)"
            >
              <ArrowRight
                class="mt-1 size-3.5 shrink-0"
                :class="isActive(hit) ? 'text-primary' : 'text-ink-4'"
                aria-hidden="true"
              />
              <span class="min-w-0">
                <span class="block truncate font-sans text-sm text-base-content">
                  <template v-for="(part, i) in highlightParts(hit.title, hit.highlights)" :key="i"
                    ><mark v-if="part.match" class="bg-transparent text-primary underline">{{
                      part.text
                    }}</mark
                    ><template v-else>{{ part.text }}</template></template
                  >
                </span>
                <span v-if="hit.subtitle" class="mt-0.5 block truncate font-mono text-[11px] text-ink-4">
                  {{ hit.subtitle }}
                </span>
              </span>
            </button>
          </div>
        </template>
      </div>

      <div class="flex items-center justify-between gap-4 border-t border-base-300 px-4 py-2">
        <span class="font-mono text-[11px] text-ink-4">{{ $t('cmdk.footer') }}</span>
        <span v-if="hits.length" class="font-mono text-[11px] text-ink-4">{{ hits.length }}</span>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search as SearchIcon, ArrowRight, Terminal } from 'lucide-vue-next'
import BaseModal from '@/components/ui/BaseModal.vue'
import { useGlobalSearch } from '@/composables/useGlobalSearch'
import { groupByKind, highlightParts, rankItems, type SearchHit } from '@/lib/search'
import { commandText, isCommandQuery, matchCommands, type CommandDef } from '@/lib/commands'
import { useTheme } from '@/composables/useTheme'
import { useI18n } from 'vue-i18n'
import { saveLanguage } from '@/lib/language'

// Focus stays in the input; `aria-activedescendant` names the active row. Rows
// follow the pointer on mousemove, not mouseenter: scrolling the list under a
// resting pointer must not steal the keyboard selection.
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const router = useRouter()
const { items, loading, failed, search } = useGlobalSearch()
const { set: setTheme } = useTheme()
const { locale } = useI18n()

const query = ref('')
const activeIndex = ref(0)

watch(
  () => props.open,
  (open) => {
    if (open) void search()
    else query.value = ''
  },
  { immediate: true },
)

// A new query is a new list: Enter must open its first row.
watch(query, () => {
  activeIndex.value = 0
})

const commandMode = computed(() => isCommandQuery(query.value))
const commandQuery = computed(() => commandText(query.value))
const commands = computed<CommandDef[]>(() =>
  commandMode.value ? matchCommands(commandQuery.value) : [],
)

const groups = computed(() =>
  commandMode.value ? [] : groupByKind(rankItems(items.value, query.value, 30)),
)
// In display order, so the arrow keys move to the neighbouring row.
const hits = computed(() => groups.value.flatMap((group) => group.hits))

const activeId = computed(() => {
  if (commandMode.value) {
    const command = commands.value[activeIndex.value]
    return command ? `cmdk-cmd-${command.id}` : undefined
  }
  const hit = hits.value[activeIndex.value]
  return hit ? `cmdk-${hit.id}` : undefined
})

function isActive(hit: SearchHit): boolean {
  return hits.value[activeIndex.value] === hit
}

const rowCount = computed(() => (commandMode.value ? commands.value.length : hits.value.length))

/** Selects a row, wrapping past either end, and keeps it in view. */
function select(index: number) {
  if (rowCount.value === 0) return
  activeIndex.value = (index + rowCount.value) % rowCount.value
  document.getElementById(activeId.value ?? '')?.scrollIntoView({ block: 'nearest' })
}

function onKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      select(activeIndex.value + 1)
      return
    case 'ArrowUp':
      event.preventDefault()
      select(activeIndex.value - 1)
      return
    case 'Home':
      event.preventDefault()
      select(0)
      return
    case 'End':
      event.preventDefault()
      select(-1)
      return
    case 'Enter': {
      if (commandMode.value) {
        const command = commands.value[activeIndex.value]
        if (command) {
          event.preventDefault()
          runCommand(command)
        }
        return
      }
      const hit = hits.value[activeIndex.value]
      if (hit) {
        event.preventDefault()
        choose(hit)
      }
      return
    }
  }
}

function choose(hit: SearchHit) {
  emit('close')
  void router.push(hit.to)
}

function setLanguage(lang: 'id' | 'en') {
  locale.value = lang
  saveLanguage(lang)
}

function runCommand(command: CommandDef) {
  switch (command.id) {
    case 'theme-dark':
      setTheme('dark')
      break
    case 'theme-light':
      setTheme('light')
      break
    case 'theme-system':
      setTheme('system')
      break
    case 'lang-id':
      setLanguage('id')
      break
    case 'lang-en':
      setLanguage('en')
      break
  }
  emit('close')
}
</script>
