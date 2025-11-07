import React from 'react'

export default function About({ info }){
  return (
    <div className="container" style={{maxWidth: '1200px', margin: '48px auto', padding: '0 24px'}}>
      <h1>About Mastersolis</h1>
      
      <div className="card" style={{background: 'white', padding: '32px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '24px'}}>
        <h2>{info.about.heading}</h2>
        <p>{info.about.body}</p>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginTop: '32px'}}>
        <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
          <h3>🎯 Mission</h3>
          <p>{info.about.mission}</p>
        </div>
        
        <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
          <h3>🔭 Vision</h3>
          <p>{info.about.vision}</p>
        </div>
      </div>

      <div className="card" style={{background: 'white', padding: '32px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginTop: '24px'}}>
        <h3>💎 Our Values</h3>
        <div style={{display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '16px'}}>
          {info.about.values && info.about.values.map((v, i) => (
            <span key={i} style={{
              background: '#eff6ff',
              color: '#1e40af',
              padding: '8px 16px',
              borderRadius: '20px',
              fontWeight: '500'
            }}>
              {v}
            </span>
          ))}
        </div>
      </div>

      {info.about.team && info.about.team.length > 0 && (
        <div style={{marginTop: '48px'}}>
          <h2>Meet Our Team</h2>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginTop: '24px'}}>
            {info.about.team.map((member, i) => (
              <div key={i} className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center'}}>
                <div style={{width: '80px', height: '80px', background: '#ddd', borderRadius: '50%', margin: '0 auto 16px'}}></div>
                <h4 style={{margin: '0 0 4px 0'}}>{member.name}</h4>
                <p style={{color: '#6b7280', fontSize: '0.9rem', margin: '0 0 12px 0'}}>{member.role}</p>
                <p style={{fontSize: '0.85rem'}}>{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
