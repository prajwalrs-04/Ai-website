import React, { useEffect, useState } from 'react'
import api from './api'

// Components
import Nav from './components/Nav'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import Projects from './pages/Projects'
import Blog from './pages/Blog'
import Careers from './pages/Careers'
import Contact from './pages/Contact'
import AdminDashboard from './pages/AdminDashboard'

export default function App(){
  const [route, setRoute] = useState('home')
  const [info, setInfo] = useState({
    home: {title: 'Loading...'},
    about: {heading: '', team: [], values: []},
    services: []
  })
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    // Load company info
    api.get('/info').then(r => setInfo(r.data)).catch(() => {})
    
    // Check admin status
    api.get('/admin/check').then(r => {
      if(r.data.authenticated) setIsAdmin(true)
    }).catch(() => {})
  }, [])

  const handleLogout = () => {
    api.post('/admin/logout').then(() => {
      setIsAdmin(false)
      setRoute('home')
    })
  }

  return (
    <div style={{minHeight: '100vh', display: 'flex', flexDirection: 'column'}}>
      <Nav 
        route={route} 
        setRoute={setRoute} 
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />
      
      <main style={{flex: 1}}>
        {route === 'home' && <Home info={info} />}
        {route === 'about' && <About info={info} />}
        {route === 'services' && <Services info={info} />}
        {route === 'projects' && <Projects />}
        {route === 'blog' && <Blog />}
        {route === 'careers' && <Careers />}
        {route === 'contact' && <Contact />}
        {route === 'admin' && <AdminDashboard setIsAdmin={setIsAdmin} />}
      </main>

      <footer style={{background: '#1f2937', color: 'white', padding: '24px', textAlign: 'center'}}>
        <p>&copy; 2024 Mastersolis Infotech. All rights reserved.</p>
      </footer>
    </div>
  )
}
