import { CatalogueOpening } from './CatalogueOpening'
import {
  CatalogueBooks,
  CatalogueCharacters,
  CatalogueFounders,
  CatalogueSystems,
  CatalogueWriting,
} from './CatalogueEntries'

export function HomeCatalogue() {
  return (
    <main id="main" tabIndex={-1} className="bg-[#f3f3f0] font-sans text-[#121211]">
      <CatalogueOpening />
      <CatalogueBooks />
      <CatalogueCharacters />
      <CatalogueSystems />
      <CatalogueWriting />
      <CatalogueFounders />
    </main>
  )
}
