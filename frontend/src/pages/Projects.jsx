import React, { useState, useEffect } from 'react'
import api from '../api'

export default function Projects(){
  const [projects, setProjects] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/projects').then(r => {
      setProjects(r.data.projects || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const filtered = filter
    ? projects.filter(p => 
        p.tags && p.tags.some(t => t.toLowerCase().includes(filter.toLowerCase()))
      )
    : projects

  const allTags = [...new Set(projects.flatMap(p => p.tags || []))]

  return (
    <div className="container" style={{maxWidth: '1200px', margin: '48px auto', padding: '0 24px'}}>
      <h1>Our Projects</h1>
      <p style={{color: '#6b7280', marginBottom: '32px'}}>
        Explore our portfolio of successful projects across various industries.
      </p>

      {/* Tag Filter */}
      <div style={{marginBottom: '32px'}}>
        <label style={{display: 'block', marginBottom: '8px', fontWeight: '500'}}>Filter by tag:</label>
        <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
          <button
            onClick={() => setFilter('')}
            style={{
              background: filter === '' ? '#2563eb' : '#e5e7eb',
              color: filter === '' ? 'white' : '#374151',
              border: 'none',
              padding: '6px 16px',
              borderRadius: '20px',
              cursor: 'pointer'
            }}
          >
            All
          </button>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setFilter(tag)}
              style={{
                background: filter === tag ? '#2563eb' : '#e5e7eb',
                color: filter === tag ? 'white' : '#374151',
                border: 'none',
                padding: '6px 16px',
                borderRadius: '20px',
                cursor: 'pointer'
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {loading && <p>Loading projects...</p>}

      {!loading && filtered.length === 0 && <p>No projects found.</p>}

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px'}}>
        {filtered.map(project => (
          <div key={project.id} className="card" style={{
            background: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            overflow: 'hidden'
          }}>
            {project.image_url && (
              <div style={{height: '200px', background: '#ddd'}}></div>
            )}
            <div style={{padding: '24px'}}>
              <h3 style={{margin: '0 0 12px 0'}}>{project.title}</h3>
              <p style={{color: '#6b7280', marginBottom: '16px'}}>{project.description}</p>
              
              <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                {project.tags && project.tags.map((tag, i) => (
                  <span key={i} style={{
                    background: '#eff6ff',
                    color: '#1e40af',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '0.85rem'
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
