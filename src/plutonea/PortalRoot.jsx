import { AppState } from './state'
import PortalApp from './App'
import './portal.css'
import './portal-theme.css'
import './portal-enhancements.css'

export default function PortalRoot() {
  return <AppState><PortalApp /></AppState>
}
