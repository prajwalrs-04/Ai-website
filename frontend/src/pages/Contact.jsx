import React, { useState } from 'react'
import api from '../api'

export default function Contact(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try{
      const res = await api.post('/contact', {name, email, message})
      if(res.data.ok){
        setStatus({ok:true, ai: res.data.ai_reply})
        setName(''); setEmail(''); setMessage('')
      } else {
        setStatus({ok:false, error: res.data.error})
      }
    }catch(err){
      setStatus({ok:false, error: err.message})
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '1rem',
    fontFamily: 'inherit'
  }

  return (
    <div className="container" style={{maxWidth: '800px', margin: '48px auto', padding: '0 24px'}}>
      <h1>Contact Us</h1>
      <p style={{color: '#6b7280', marginBottom: '32px'}}>
        Have a question or want to work with us? Send us a message!
      </p>

      <div style={{display: 'grid', gridTemplateColumns: '1fr', gap: '32px'}}>
        <div className="card" style={{
          background: 'white',
          padding: '32px',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h2>Send a Message</h2>
          <form onSubmit={submit} style={{display:'grid',gap:'16px', marginTop: '16px'}}>
            <div>
              <label style={{display: 'block', marginBottom: '6px', fontWeight: '500'}}>Name</label>
              <input
                style={inputStyle}
                placeholder="Your name"
                value={name}
                onChange={e=>setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{display: 'block', marginBottom: '6px', fontWeight: '500'}}>Email</label>
              <input
                type="email"
                style={inputStyle}
                placeholder="your@email.com"
                value={email}
                onChange={e=>setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{display: 'block', marginBottom: '6px', fontWeight: '500'}}>Message</label>
              <textarea
                style={{...inputStyle, minHeight: '120px', resize: 'vertical'}}
                placeholder="Tell us about your project or inquiry..."
                value={message}
                onChange={e=>setMessage(e.target.value)}
                required
              />
            </div>

            <button type="submit" style={{
              background: '#2563eb',
              color: 'white',
              border: 'none',
              padding: '14px',
              borderRadius: '6px',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}>
              Send Message
            </button>
          </form>

          {status && status === 'sending' && (
            <div style={{marginTop: '16px', padding: '12px', background: '#eff6ff', borderRadius: '6px'}}>
              Sending...
            </div>
          )}

          {status && status.ok === true && (
            <div style={{marginTop: '16px'}}>
              <div style={{
                padding: '16px',
                background: '#dcfce7',
                borderLeft: '4px solid #10b981',
                borderRadius: '6px',
                marginBottom: '12px'
              }}>
                <strong>✓ Message sent successfully!</strong>
              </div>
              <div style={{
                padding: '16px',
                background: '#f0fdf4',
                border: '1px solid #86efac',
                borderRadius: '6px'
              }}>
                <strong>Auto-Reply (AI Generated):</strong>
                <p style={{margin: '8px 0 0 0', whiteSpace: 'pre-wrap'}}>{status.ai}</p>
              </div>
            </div>
          )}

          {status && status.ok === false && (
            <div style={{
              marginTop: '16px',
              padding: '16px',
              background: '#fee2e2',
              borderLeft: '4px solid #ef4444',
              borderRadius: '6px',
              color: '#991b1b'
            }}>
              <strong>Error:</strong> {status.error}
            </div>
          )}
        </div>

        <div className="card" style={{
          background: 'white',
          padding: '32px',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3>Get in Touch</h3>
          <div style={{display: 'grid', gap: '16px', marginTop: '16px'}}>
            <div>
              <strong>📧 Email</strong>
              <p style={{margin: '4px 0 0 0', color: '#6b7280'}}>contact@mastersolis.com</p>
            </div>
            <div>
              <strong>📞 Phone</strong>
              <p style={{margin: '4px 0 0 0', color: '#6b7280'}}>+1 (555) 123-4567</p>
            </div>
            <div>
              <strong>📍 Address</strong>
              <p style={{margin: '4px 0 0 0', color: '#6b7280'}}>
                123 Tech Street<br />
                San Francisco, CA 94105
              </p>
            </div>
            <div>
              <strong>🕐 Business Hours</strong>
              <p style={{margin: '4px 0 0 0', color: '#6b7280'}}>
                Monday - Friday: 9:00 AM - 6:00 PM PST
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
