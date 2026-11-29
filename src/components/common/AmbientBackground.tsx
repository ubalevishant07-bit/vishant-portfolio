import { useLocation } from 'react-router-dom'
/** Mounted once in Layout. Layers: base gradient (on .bg), 3 drifting light spots, grid, beam, grain. All pointer-events:none. */
export default function AmbientBackground() {
  const { pathname } = useLocation()
  const scene = pathname === '/' ? 'home' : pathname.split('/')[1] || 'home'
  return (
    <div className="bg" data-scene={scene} aria-hidden="true">
      <i className="bg__blob b1" /><i className="bg__blob b2" /><i className="bg__blob b3" />
      <i className="bg__grid" /><i className="bg__beam" /><i className="bg__grain" />
    </div>
  )
}
