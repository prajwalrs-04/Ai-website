import React from 'react'

export default function Services({ info }){
  return (
    <div className="container" style={{maxWidth: '1200px', margin: '48px auto', padding: '0 24px'}}>
      <h1>Our Services</h1>
      <p style={{color: '#6b7280', marginBottom: '32px'}}>
        We offer comprehensive web development and AI solutions tailored to your business needs.
      </p>

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px'}}>
        {info.services && info.services.map(service => (
          <div key={service.id} className="card" style={{
            background: 'white',
            padding: '32px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            transition: 'transform 0.2s',
            cursor: 'pointer'
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <h3 style={{color: '#1f2937', marginBottom: '12px'}}>{service.title}</h3>
            <p style={{color: '#6b7280', lineHeight: '1.6'}}>{service.desc}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{
        background: '#f3f4f6',
        padding: '32px',
        borderRadius: '8px',
        marginTop: '48px',
        textAlign: 'center'
      }}>
        <h3>Need a Custom Solution?</h3>
        <p>Contact us to discuss your project requirements and get a free consultation.</p>
        <button style={{
          background: '#2563eb',
          color: 'white',
          border: 'none',
          padding: '12px 32px',
          borderRadius: '6px',
          fontSize: '1rem',
          cursor: 'pointer',
          marginTop: '16px'
        }}>
          Get Started
        </button>
      </div>
    </div>
  )
}
