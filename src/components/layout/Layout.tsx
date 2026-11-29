import { NavLink, Outlet, Link } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../../context/ThemeContext'
import AmbientBackground from '../common/AmbientBackground'
import { SocialLinks } from '../common/SocialLinks'

const NAV = [['/', 'Home'], ['/about', 'About'], ['/projects', 'Projects'], ['/skills', 'Skills'], ['/achievements', 'Achievements'], ['/certificates', 'Certificates'], ['/resume', 'Resume'], ['/blog', 'Blog'], ['/contact', 'Contact']] as const

export default function Layout() {
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  return (
    <>
      <AmbientBackground />
      <a href="#main" className="skip">Skip to content</a>
      <header className="nav no-print">
        <Link to="/" className="brand">Vishant Ubale</Link>
        <button className="nav__toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(o => !o)}>Menu</button>
        <nav id="menu" aria-label="Primary" data-open={open}>
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
        </nav>
        <button onClick={toggle} className="icon-btn" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="footer no-print">
        <p>© {new Date().getFullYear()} Vishant Ubale</p>
        <SocialLinks />
        <Link to="/contact">Contact</Link>
        <button className="link-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>
      </footer>
    </>
  )
}
