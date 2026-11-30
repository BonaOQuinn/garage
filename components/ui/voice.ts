/**
 * The F.R.I.D.A.Y. voice, picked from the visitor's own browser voices. FRIDAY is
 * Irish, so prefer an Irish English voice, then a British female one, then any
 * English female voice. What visitors hear depends on the voices their device has.
 */
const FEMALE = /female|woman|emily|hazel|susan|libby|sonia|maisie|kate|serena|fiona|moira|tessa|zira|aria|jenny|samantha|karen/i

function pickVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
  return (
    voices.find((v) => v.lang === 'en-IE' && FEMALE.test(v.name)) ??
    voices.find((v) => v.lang === 'en-IE') ??
    voices.find((v) => v.lang === 'en-GB' && FEMALE.test(v.name)) ??
    voices.find((v) => FEMALE.test(v.name)) ??
    null
  )
}

export function jarvisUtterance(text: string) {
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = pickVoice()
  utterance.voice = voice
  utterance.lang = voice?.lang ?? 'en-IE'
  utterance.rate = 1
  utterance.pitch = 1.05
  return utterance
}

/**
 * Runs `then` once the browser has loaded its voices. On a first visit Chrome and
 * Edge report no voices for a moment, and speaking then uses the default (often male)
 * voice. Gives up waiting after a second and a half. Returns a function that cancels.
 */
export function whenVoicesReady(then: () => void) {
  const synth = window.speechSynthesis
  if (synth.getVoices().length > 0) {
    then()
    return () => {}
  }
  let done = false
  const run = () => {
    if (done) return
    done = true
    synth.removeEventListener('voiceschanged', run)
    window.clearTimeout(timer)
    then()
  }
  synth.addEventListener('voiceschanged', run)
  const timer = window.setTimeout(run, 1500)
  return () => {
    done = true
    synth.removeEventListener('voiceschanged', run)
    window.clearTimeout(timer)
  }
}
