import GarageScene from './components/canvas/GarageScene'
import CarPartPanel from './components/ui/CarPartPanel'
import ControlsHint from './components/ui/ControlsHint'
import EducationModal from './components/ui/EducationModal'
import JarvisGuide from './components/ui/JarvisGuide'
import JarvisIntro from './components/ui/JarvisIntro'
import QuickView from './components/ui/QuickView'
import QuickViewButton from './components/ui/QuickViewButton'
import SuitHudModal from './components/ui/SuitHudModal'

export default function App() {
  return (
    <main className="relative h-full w-full">
      <GarageScene />
      <ControlsHint />
      <EducationModal />
      <SuitHudModal />
      <CarPartPanel />
      <JarvisGuide />
      <QuickViewButton />
      <QuickView />
      <JarvisIntro />
    </main>
  )
}
