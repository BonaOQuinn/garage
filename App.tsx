import GarageScene from './components/canvas/GarageScene'
import CarPartPanel from './components/ui/CarPartPanel'
import ControlsHint from './components/ui/ControlsHint'
import EducationModal from './components/ui/EducationModal'
import JarvisIntro from './components/ui/JarvisIntro'
import SuitHudModal from './components/ui/SuitHudModal'

export default function App() {
  return (
    <main className="relative h-full w-full">
      <GarageScene />
      <ControlsHint />
      <EducationModal />
      <SuitHudModal />
      <CarPartPanel />
      <JarvisIntro />
    </main>
  )
}
