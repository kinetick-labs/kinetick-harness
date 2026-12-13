/** Presentation-only Add Host form; every message comes from the preload's locale payload. */
const api = window.khHostForm
const messages = api.locale.messages
const form = document.getElementById('host-form')
const label = document.getElementById('label')
const origin = document.getElementById('origin')
const token = document.getElementById('token')
const submit = document.getElementById('submit')
const error = document.getElementById('error')
let busy = false

document.documentElement.lang = api.locale.id
document.title = messages.hostFormTitle
document.getElementById('title').textContent = messages.hostFormTitle
document.getElementById('label-text').textContent = messages.hostFormLabel
document.getElementById('origin-text').textContent = messages.hostFormOrigin
document.getElementById('token-text').textContent = messages.hostFormToken
document.getElementById('cancel').textContent = messages.cancel
submit.textContent = messages.hostFormAdd
label.placeholder = messages.hostFormLabelPlaceholder
origin.placeholder = messages.hostFormOriginPlaceholder
token.placeholder = messages.hostFormTokenPlaceholder

document.getElementById('cancel').addEventListener('click', () => { void api.close() })

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (busy) return
  busy = true
  submit.disabled = true
  error.hidden = true
  try {
    const result = await api.submit({ label: label.value, origin: origin.value, token: token.value })
    if (result.ok) {
      // The main process has already written the Host; closing is the only remaining step.
      await api.close()
      return
    }
    error.textContent = result.message
    error.hidden = false
  } catch {
    error.textContent = messages.hostFormFailed
    error.hidden = false
  } finally {
    busy = false
    submit.disabled = false
  }
})

label.focus()
