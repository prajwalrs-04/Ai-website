import React from 'react'

export default function Nav({ route, setRoute, isAdmin, onLogout }){
  const navLink = (name, label) => (
    <a 
      href="#" 
      onClick={(e) => {e.preventDefault(); setRoute(name)}}
      style={{
        color: route === name ? '#2563eb' : '#4b5563',
        fontWeight: route === name ? 'bold' : 'normal',
        textDecoration: 'none',
        padding: '8px 12px'
      }}
    >
      {label}
    </a>
  )

  return (
    <nav style={{
      background: 'white',
      borderBottom: '1px solid #e5e7eb',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      flexWrap: 'wrap'
    }}>
      <h2 style={{margin: 0, marginRight: 'auto', color: '#1f2937'}}>
        Mastersolis
      </h2>
      
      {navLink('home', 'Home')}
      {navLink('about', 'About')}
      {navLink('services', 'Services')}
      {navLink('projects', 'Projects')}
      {navLink('blog', 'Blog')}
      {navLink('careers', 'Careers')}
      {navLink('contact', 'Contact')}
      
      {isAdmin ? (
        <>
          {navLink('admin', 'Dashboard')}
          <button onClick={onLogout} style={{
            background: '#ef4444',
            color: 'white',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Logout
          </button>
        </>
      ) : (
        navLink('admin', 'Admin')
      )}
    </nav>
  )
}
