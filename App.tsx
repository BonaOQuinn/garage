import GarageScene from './components/canvas/GarageScene'
import ControlsHint from './components/ui/ControlsHint'
import EducationModal from './components/ui/EducationModal'
import JarvisIntro from './components/ui/JarvisIntro'

export default function App() {
  return (
    <main className="relative h-full w-full">
      <GarageScene />
      <ControlsHint />
      <EducationModal />
      <JarvisIntro />
    </main>
  )
}
