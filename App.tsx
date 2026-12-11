import { lazy, Suspense, useEffect, useState } from 'react'
import { useGarageStore } from './store/useGarageStore'
import CalibratingNotice from './components/ui/CalibratingNotice'
import CarPartPanel from './components/ui/CarPartPanel'
import ContactLinksA11y from './components/ui/ContactLinksA11y'
import DeskPanelMobile from './components/ui/DeskPanelMobile'
import ControlsHint from './components/ui/ControlsHint'
import EducationModal from './components/ui/EducationModal'
import JarvisGuide from './components/ui/JarvisGuide'
import Joystick from './components/ui/Joystick'
import JarvisIntro from './components/ui/JarvisIntro'
import QuickView from './components/ui/QuickView'
import RotatePrompt from './components/ui/RotatePrompt'
import SuitHudModal from './components/ui/SuitHudModal'
import TopBar from './components/ui/TopBar'

// The 3D engine is most of the download, so it loads behind the intro instead of before it.
const GarageScene = lazy(() => import('./components/canvas/GarageScene'))

/**
 * Starting the 3D engine briefly blocks the page, so wait until the intro is on
 * screen and the browser is idle. Clicking Yes starts it straight away.
 */
function useSceneStart() {
  const entered = useGarageStore((s) => s.mode !== 'INTRO')
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(() => setIdle(true), { timeout: 1500 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(() => setIdle(true), 800)
    return () => clearTimeout(id)
  }, [])
  return idle || entered
}

export default function App() {
  const startScene = useSceneStart()
  return (
    <main className="relative h-full w-full">
      {startScene && (
        <Suspense fallback={null}>
          <GarageScene />
        </Suspense>
      )}
      <ControlsHint />
      <EducationModal />
      <SuitHudModal />
      <CarPartPanel />
      <ContactLinksA11y />
      <DeskPanelMobile />
      <JarvisGuide />
      <TopBar />
      <Joystick />
      <QuickView />
      <RotatePrompt />
      <JarvisIntro />
      <CalibratingNotice />
    </main>
  )
}
