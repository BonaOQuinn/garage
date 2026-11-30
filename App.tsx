import { lazy, Suspense } from 'react'
import CarPartPanel from './components/ui/CarPartPanel'
import ContactLinksA11y from './components/ui/ContactLinksA11y'
import ControlsHint from './components/ui/ControlsHint'
import EducationModal from './components/ui/EducationModal'
import JarvisGuide from './components/ui/JarvisGuide'
import JarvisIntro from './components/ui/JarvisIntro'
import QuickView from './components/ui/QuickView'
import QuickViewButton from './components/ui/QuickViewButton'
import SuitHudModal from './components/ui/SuitHudModal'

// The 3D engine is most of the download, so it loads behind the intro instead of before it.
const GarageScene = lazy(() => import('./components/canvas/GarageScene'))

export default function App() {
  return (
    <main className="relative h-full w-full">
      <Suspense fallback={null}>
        <GarageScene />
      </Suspense>
      <ControlsHint />
      <EducationModal />
      <SuitHudModal />
      <CarPartPanel />
      <ContactLinksA11y />
      <JarvisGuide />
      <QuickViewButton />
      <QuickView />
      <JarvisIntro />
    </main>
  )
}
