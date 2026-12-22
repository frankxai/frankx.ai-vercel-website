import { DoorClose, DoorOpening, DoorRoutes, DoorTaste } from './DoorSections'
import { LayerAssembly } from './LayerAssembly'

export function HomeFounderDoor() {
  return (
    <main id="main" tabIndex={-1} className="bg-[#09090b] font-sans text-[#fafafa]">
      <DoorOpening />
      <LayerAssembly />
      <DoorRoutes />
      <DoorTaste />
      <DoorClose />
    </main>
  )
}
