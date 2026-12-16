<script setup lang="ts">
const props = defineProps<{ settings: ReturnType<typeof useSettings> }>()
const { isOpen } = useSettingsModal()
const { groups, loading, read, set, resetGroup } = props.settings

// 弹窗关闭后焦点已被恢复到触发项，把命令面板的搜索框拉回来
function onAfterLeave() {
  focusCommandPalette()
}
</script>

<template>
  <UModal
    v-model:open="isOpen"
    title="Settings"
    close
    :ui="{
      content: 'w-[70vw] max-w-none h-[70vh]',
      body: 'flex-1 min-h-0 p-0 sm:p-0',
    }"
    @after:leave="onAfterLeave"
  >
    <template #body>
      <div
        v-if="!loading"
        class="h-full space-y-6 overflow-y-auto p-4 sm:p-6 scrollbar-none"
      >
        <UCard v-for="group in groups" :key="group.key" :ui="{ body: 'p-0 sm:p-0' }">
          <template #header>
            <div class="flex items-start justify-between gap-3">
              <h2 class="text-base font-semibold text-highlighted">
                <UTooltip :text="group.description" :disabled="!group.description">
                  <span>{{ group.title }}</span>
                </UTooltip>
              </h2>
              <UButton
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="Reset group"
                @click="resetGroup(group.key)"
              />
            </div>
          </template>

          <div class="divide-y divide-default">
            <UFormField
              v-for="field in group.fields"
              :key="field.key"
              orientation="horizontal"
              :label="field.title"
              :ui="{ root: 'place-items-center px-4 py-3 sm:px-6', wrapper: 'min-w-0' }"
            >
              <template #label>
                <UTooltip :text="field.description" :disabled="!field.description">
                  <span>{{ field.title }}</span>
                </UTooltip>
              </template>

              <USwitch
                v-if="field.type === 'boolean'"
                :model-value="read(group.key, field.key)"
                @update:model-value="set(group.key, field.key, $event)"
              />
              <UInputTags
                v-else-if="field.type === 'array'"
                :model-value="read(group.key, field.key)"
                placeholder="Type and press Enter"
                class="w-64 shrink-0"
                @update:model-value="set(group.key, field.key, $event)"
              />
              <UInput
                v-else
                :model-value="read(group.key, field.key)"
                class="w-64 shrink-0"
                @update:model-value="set(group.key, field.key, $event)"
              />
            </UFormField>
          </div>
        </UCard>
      </div>
    </template>
  </UModal>
</template>
