/** The J.A.R.V.I.S. voice: a British voice from the browser's built-in speech, slightly slow and low. */
export function jarvisUtterance(text: string) {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-GB'
  utterance.voice =
    window.speechSynthesis.getVoices().find((v) => v.lang === 'en-GB' && /male|george|ryan|daniel/i.test(v.name)) ?? null
  utterance.rate = 0.95
  utterance.pitch = 0.9
  return utterance
}
