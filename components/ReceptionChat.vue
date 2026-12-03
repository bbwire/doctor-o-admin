<template>
  <div class="flex h-[28rem] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
    <div ref="scroller" class="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
      <p v-if="loading && !messages.length" class="py-8 text-center text-sm text-gray-500">
        Loading messages…
      </p>
      <p v-else-if="error" class="text-sm text-red-600 dark:text-red-400">
        {{ error }}
      </p>
      <p v-else-if="!messages.length" class="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
        No messages yet. Write to {{ patientName || 'the patient' }} below.
      </p>
      <div
        v-for="message in messages"
        :key="message.id"
        class="flex"
        :class="message.sender === 'reception' ? 'justify-end' : 'justify-start'"
      >
        <div
          class="max-w-[85%] rounded-2xl px-3 py-2 text-sm"
          :class="bubbleClass(message.sender)"
        >
          <p class="mb-0.5 text-[10px] font-semibold uppercase tracking-wide opacity-70">
            {{ senderLabel(message.sender) }}
          </p>
          <p v-if="message.text" class="whitespace-pre-wrap break-words">
            {{ message.text }}
          </p>
          <a
            v-if="message.attachment_url"
            :href="message.attachment_url"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-1 inline-block text-xs underline"
          >
            Attachment
          </a>
          <p class="mt-1 text-[10px] opacity-70">
            {{ formatTime(message.at) }}
          </p>
        </div>
      </div>
    </div>
    <form class="flex items-end gap-2 border-t border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900" @submit.prevent="send">
      <UTextarea
        v-model="draft"
        :rows="2"
        placeholder="Message the patient..."
        class="min-w-0 flex-1"
        @keydown.enter.exact.prevent="send"
      />
      <UButton
        type="submit"
        icon="i-lucide-send"
        :loading="sending"
        :disabled="!draft.trim()"
      >
        Send
      </UButton>
    </form>
  </div>
</template>

<script setup>
const props = defineProps({
  consultationId: {
    type: [Number, String],
    required: true
  },
  patientName: {
    type: String,
    default: ''
  }
})

const { get, post } = useAdminApi()

const messages = ref([])
const draft = ref('')
const loading = ref(false)
const sending = ref(false)
const error = ref('')
const scroller = ref(null)
let pollTimer = null

function senderLabel (sender) {
  if (sender === 'reception') return 'Reception'
  if (sender === 'doctor') return 'Doctor'
  if (sender === 'patient') return props.patientName || 'Patient'
  return sender || 'Message'
}

function bubbleClass (sender) {
  if (sender === 'reception') return 'bg-primary-600 text-white'
  if (sender === 'doctor') return 'bg-gray-200 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
  return 'bg-white text-gray-900 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-100 dark:ring-gray-700'
}

function formatTime (value) {
  if (!value) return ''
  try {
    return new Date(value).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
  } catch (_) {
    return value
  }
}

function scrollToEnd () {
  nextTick(() => {
    const el = scroller.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

async function loadMessages () {
  if (!props.consultationId) return
  error.value = ''
  try {
    const res = await get(`admin/consultations/${props.consultationId}/messages`)
    messages.value = Array.isArray(res?.data) ? res.data : []
    scrollToEnd()
  } catch (e) {
    error.value = adminApiError(e, 'Could not load messages.')
  }
}

async function send () {
  const text = draft.value.trim()
  if (!text || sending.value) return
  sending.value = true
  error.value = ''
  try {
    const res = await post(`admin/consultations/${props.consultationId}/messages`, { text })
    const created = res?.data
    if (created?.id && !messages.value.some(message => message.id === created.id)) {
      messages.value = [...messages.value, created]
    }
    draft.value = ''
    scrollToEnd()
  } catch (e) {
    error.value = adminApiError(e, 'Could not send that message.')
  } finally {
    sending.value = false
  }
}

watch(() => props.consultationId, () => {
  messages.value = []
  loading.value = true
  loadMessages().finally(() => {
    loading.value = false
  })
}, { immediate: true })

onMounted(() => {
  pollTimer = setInterval(() => {
    loadMessages()
  }, 4000)
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})
</script>
