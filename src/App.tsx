import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home/Home'
import Contact from './pages/Contact/Contact'
import NotFound from './pages/NotFound/NotFound'
import About from './pages/About/About'
import Skills from './pages/Skills/Skills'
import Education from './pages/Education/Education'
import Achievements from './pages/Achievements/Achievements'
import Certificates from './pages/Certificates/Certificates'
import Resume from './pages/Resume/Resume'
import Blog from './pages/Blog/Blog'
import BlogDetails from './pages/Blog/BlogDetails'
import Projects from './pages/Projects/Projects'
import ProjectDetails from './pages/Projects/ProjectDetails'
// Admin code is split into its own chunk and never loaded for public visitors.
const RequireAdmin = lazy(() => import('./admin/layout/RequireAdmin'))
const AdminLogin = lazy(() => import('./admin/layout/AdminLogin'))
const ResetPassword = lazy(() => import('./admin/layout/ResetPassword'))
const AdminLayout = lazy(() => import('./admin/layout/AdminLayout'))
const Overview = lazy(() => import('./admin/layout/Overview'))
const Messages = lazy(() => import('./admin/layout/Messages'))
const ResourceAdmin = lazy(() => import('./admin/resources/ResourceAdmin'))
const SocialLinksAdmin = lazy(() => import('./admin/social/SocialLinksAdmin'))

export default function App() {
  return (
    <Suspense fallback={<p className="page" role="status">Loading…</p>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:slug" element={<ProjectDetails />} />
          <Route path="contact" element={<Contact />} />
          <Route path="about" element={<About />} />
          <Route path="skills" element={<Skills />} />
          <Route path="education" element={<Education />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="resume" element={<Resume />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogDetails />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin/reset-password" element={<ResetPassword />} />
        <Route element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route path="admin" element={<Overview />} />
            <Route path="admin/social" element={<SocialLinksAdmin />} />
            <Route path="admin/messages" element={<Messages />} />
            <Route path="admin/:resource" element={<ResourceAdmin />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
