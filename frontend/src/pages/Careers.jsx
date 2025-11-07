import React, { useState, useEffect } from 'react'
import api from '../api'
import ResumeBuilder from '../components/ResumeBuilder'

export default function Careers(){
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState(null)
  const [showResumeBuilder, setShowResumeBuilder] = useState(false)

  useEffect(() => {
    api.get('/jobs').then(r => {
      setJobs(r.data.jobs || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleApplyClick = (job) => {
    setSelectedJob(job)
    setShowResumeBuilder(true)
  }

  if (showResumeBuilder) {
    return (
      <ResumeBuilder
        job={selectedJob}
        onBack={() => setShowResumeBuilder(false)}
        onSubmitSuccess={() => {
          setShowResumeBuilder(false)
          setSelectedJob(null)
        }}
      />
    )
  }

  return (
    <div className="container" style={{maxWidth: '1000px', margin: '48px auto', padding: '0 24px'}}>
      <h1>Careers at Mastersolis</h1>
      <p style={{color: '#6b7280', marginBottom: '32px'}}>
        Join our team and help us build the future of web development.
      </p>

      {loading && <p>Loading opportunities...</p>}

      {!loading && jobs.filter(j => j.status === 'open').length === 0 && (
        <div className="card" style={{background: 'white', padding: '32px', borderRadius: '8px', textAlign: 'center'}}>
          <p>No open positions at the moment. Check back soon!</p>
        </div>
      )}

      <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
        {jobs.filter(j => j.status === 'open').map(job => (
          <div key={job.id} className="card" style={{
            background: 'white',
            padding: '32px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px'}}>
              <div>
                <h2 style={{margin: '0 0 8px 0'}}>{job.title}</h2>
                <div style={{display: 'flex', gap: '16px', color: '#6b7280', fontSize: '0.9rem'}}>
                  <span>📍 {job.location}</span>
                  <span>💼 {job.type}</span>
                  <span>📅 Posted {new Date(job.posted_date).toLocaleDateString()}</span>
                </div>
              </div>
              <span style={{
                background: '#dcfce7',
                color: '#166534',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: '500'
              }}>
                Open
              </span>
            </div>

            <p style={{marginBottom: '16px', lineHeight: '1.6'}}>{job.description}</p>

            <div style={{marginBottom: '24px'}}>
              <h4 style={{margin: '0 0 8px 0'}}>Requirements:</h4>
              <ul style={{margin: 0, paddingLeft: '20px'}}>
                {job.requirements && job.requirements.map((req, i) => (
                  <li key={i} style={{marginBottom: '4px'}}>{req}</li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => handleApplyClick(job)}
              style={{
                background: '#2563eb',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '6px',
                fontSize: '1rem',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Apply Now
            </button>
          </div>
        ))}
      </div>

      <div className="card" style={{
        background: '#f9fafb',
        padding: '32px',
        borderRadius: '8px',
        marginTop: '48px',
        textAlign: 'center'
      }}>
        <h3>Don't see the right role?</h3>
        <p>Send us your resume and we'll keep you in mind for future opportunities.</p>
        <button style={{
          background: '#6b7280',
          color: 'white',
          border: 'none',
          padding: '10px 24px',
          borderRadius: '6px',
          cursor: 'pointer',
          marginTop: '12px'
        }}>
          Submit General Application
        </button>
      </div>
    </div>
  )
}
