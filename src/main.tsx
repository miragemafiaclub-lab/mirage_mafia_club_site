import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
// Fonts served from the site itself (woff2, split by alphabet: a page downloads only the scripts it shows).
import '@fontsource/oswald/500.css'
import '@fontsource/oswald/600.css'
import '@fontsource/golos-text/400.css'
import '@fontsource/golos-text/500.css'
import '@fontsource/golos-text/600.css'
import '@fontsource/golos-text/700.css'
import '@fontsource/caveat/700.css'
import './index.css'
import App from './App.tsx'
// After every component's styles, so the shared hover and page-transition rules win ties.
import './motion.css'
import { PageDataProvider } from './pageData.tsx'
import { readEmbeddedPageData } from './pageDataUrl.ts'
import TransitionRouter from './TransitionRouter.tsx'
import { hideBrokenImages } from './brokenImages.ts'
import { reloadStaleTab } from './staleTab.ts'

hideBrokenImages()
reloadStaleTab()

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <TransitionRouter>
      <PageDataProvider cache={readEmbeddedPageData()}>
        <App />
      </PageDataProvider>
    </TransitionRouter>
  </StrictMode>
)

// Built pages arrive with their HTML already inside #root (scripts/build.mjs): React takes it over.
// The dev server sends an empty #root, and the 404 page was drawn for no address in particular
// (data-fresh): there the app is drawn from scratch.
if (root.firstElementChild && !root.hasAttribute('data-fresh')) hydrateRoot(root, app)
else {
  root.replaceChildren()
  createRoot(root).render(app)
}
