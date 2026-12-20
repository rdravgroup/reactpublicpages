import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { PrivacyModalProvider } from './context/PrivacyModalContext.jsx'
import Navbar from './components/Navbar/Navbar.jsx'
import Footer from './components/Footer/Footer.jsx'
import BottomNav from './components/shared/BottomNav.jsx'
import ScrollToTop from './components/shared/ScrollToTop.jsx'
import './App.css'

const Home     = lazy(() => import('./pages/Home.jsx'))
const Services = lazy(() => import('./pages/Services.jsx'))
const Products = lazy(() => import('./pages/Products.jsx'))
const SharmanshBuilders = lazy(() => import('./pages/SharmanshBuilders.jsx'))
const About    = lazy(() => import('./pages/About.jsx'))
const Blog     = lazy(() => import('./pages/Blog.jsx'))
const Contact  = lazy(() => import('./pages/Contact.jsx'))
const ReactStudy = lazy(() => import('./pages/ReactStudyPage.jsx'))
const DotNetStudy = lazy(() => import('./pages/DotNetStudyPage.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const Unsubscribe = lazy(() => import('./pages/Unsubscribe.jsx'))
const Privacy  = lazy(() => import('./pages/Privacy.jsx'))
const PlutoneaPortal = lazy(() => import('./plutonea/PortalRoot.jsx'))

function Loader() {
  return (
    <div className="page-loader">
      <div className="page-loader__spinner" />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <PrivacyModalProvider>
          <ScrollToTop />
          <ApplicationRouter />
        </PrivacyModalProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}

const PORTAL_ROOTS = ['/classifieds', '/marketplace', '/home-services', '/category', '/service', '/wishlist', '/notifications', '/chats', '/sell', '/my-listings', '/profile', '/partner', '/admin', '/cart', '/checkout', '/bookings', '/login', '/register', '/cars', '/buy-sell']

function ApplicationRouter() {
  const { pathname } = useLocation()
  const callbackParams = new URLSearchParams(window.location.search)
  const callbackHash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const hasPortalOAuthCallback = (callbackParams.has('accessToken') && callbackParams.has('refreshToken')) || (callbackHash.has('accessToken') && callbackHash.has('refreshToken'))
  const showPortal = hasPortalOAuthCallback || PORTAL_ROOTS.some(root => pathname === root || pathname.startsWith(`${root}/`))
  return showPortal ? <Suspense fallback={<Loader />}><PlutoneaPortal /><Footer /></Suspense> : <MarketingSite />
}

function MarketingSite() {
  return <>
    <Navbar />
    <main className="app-main">
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/products" element={<Products />} />
          <Route path="/sharmansh-builders" element={<SharmanshBuilders />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/study" element={<ReactStudy />} />
          <Route path="/study/react" element={<ReactStudy />} />
          <Route path="/study/dotnet" element={<DotNetStudy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
    <Footer />
    <BottomNav />
  </>
}
