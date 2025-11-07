import React from 'react'

export default function Home({ info }){
  return (
    <div>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '80px 24px',
        textAlign: 'center'
      }}>
        <h1 style={{fontSize: '3rem', margin: '0 0 16px 0'}}>{info.home.title}</h1>
        <p style={{fontSize: '1.5rem', opacity: 0.9}}>{info.home.tagline}</p>
        <p style={{fontSize: '1.2rem', marginTop: '24px'}}>{info.home.hero_text}</p>
      </div>

      {/* Content */}
      <div className="container" style={{maxWidth: '1200px', margin: '48px auto', padding: '0 24px'}}>
        <div className="card" style={{
          background: 'white',
          padding: '32px',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h2>Welcome to Mastersolis Infotech</h2>
          <p>{info.home.content}</p>
          
          <div style={{marginTop: '32px'}}>
            <h3>Why Choose Us?</h3>
            <ul style={{lineHeight: '1.8'}}>
              <li>🚀 AI-Powered Development</li>
              <li>💡 Innovative Solutions</li>
              <li>🎯 Results-Driven Approach</li>
              <li>👥 Expert Team</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
