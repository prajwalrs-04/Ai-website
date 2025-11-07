import React, { useState, useEffect } from 'react'
import api from '../api'

export default function AdminDashboard({ setIsAdmin }){
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [activeTab, setActiveTab] = useState('analytics')
  
  // Data states
  const [analytics, setAnalytics] = useState(null)
  const [contacts, setContacts] = useState([])
  const [applications, setApplications] = useState([])
  const [projects, setProjects] = useState([])
  const [blogPosts, setBlogPosts] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [jobs, setJobs] = useState([])

  // Forms
  const [newProject, setNewProject] = useState({title: '', description: '', tags: ''})
  const [newBlog, setNewBlog] = useState({title: '', content: '', author: 'Admin'})
  const [newTestimonial, setNewTestimonial] = useState({client_name: '', company: '', text: '', rating: 5})
  const [newJob, setNewJob] = useState({title: '', description: '', requirements: '', location: 'Remote', type: 'Full-time'})

  // Resume filter
  const [resumeFilter, setResumeFilter] = useState({minScore: 0, skills: '', experience: ''})

  useEffect(() => {
    // If a token is stored from a previous login, attach it to API and load data
    try {
      const savedToken = window.localStorage.getItem('admin_token')
      if (savedToken) {
        api.defaults.headers.common['X-Admin-Token'] = savedToken
        setAuthenticated(true)
        setIsAdmin(true)
        loadDashboardData()
        return
      }
    } catch (e) {}

    api.get('/admin/check').then(r => {
      if (r.data.authenticated) {
        setAuthenticated(true)
        loadDashboardData()
      }
    }).catch(() => {})
  }, [])

  const loadDashboardData = () => {
    api.get('/analytics').then(r => setAnalytics(r.data)).catch(() => {})
    api.get('/admin/contacts').then(r => setContacts(r.data.contacts || [])).catch(() => {})
    api.get('/applications').then(r => setApplications(r.data.applications || [])).catch(() => {})
    api.get('/projects').then(r => setProjects(r.data.projects || [])).catch(() => {})
    api.get('/blog').then(r => setBlogPosts(r.data.posts || [])).catch(() => {})
    api.get('/testimonials').then(r => setTestimonials(r.data.testimonials || [])).catch(() => {})
    api.get('/jobs').then(r => setJobs(r.data.jobs || [])).catch(() => {})
  }

  const handleLogin = (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    api.post('/admin/login', { username, password })
      .then(r => {
        if (r.data.ok) {
          setAuthenticated(true)
          setIsAdmin(true)
          // If server returned a token, store it and attach to axios for subsequent calls
          if (r.data.token) {
            try {
              window.localStorage.setItem('admin_token', r.data.token)
            } catch (e) {}
            api.defaults.headers.common['X-Admin-Token'] = r.data.token
          }
          loadDashboardData()
        }
      })
      .catch(err => {
        setError('Invalid credentials')
      })
      .finally(() => setLoading(false))
  }

  const handleLogoutAction = () => {
    // Remove stored token and header, tell backend to logout
    const token = window.localStorage.getItem('admin_token')
    api.post('/admin/logout', {}, { headers: token ? { 'X-Admin-Token': token } : {} }).catch(() => {})
    delete api.defaults.headers.common['X-Admin-Token']
    try { window.localStorage.removeItem('admin_token') } catch (e) {}
    setAuthenticated(false)
    setIsAdmin(false)
    setActiveTab('analytics')
  }

  const addProject = () => {
    const tags = newProject.tags.split(',').map(t => t.trim()).filter(t => t)
    api.post('/projects', { ...newProject, tags })
      .then(() => {
        setNewProject({title: '', description: '', tags: ''})
        loadDashboardData()
        alert('Project added!')
      })
      .catch(err => {
        console.error('Error adding project:', err)
        const errorMsg = err.response?.data?.error || err.message || 'Unknown error'
        alert('Error adding project: ' + errorMsg)
      })
  }

  const addBlog = () => {
    api.post('/blog', newBlog)
      .then(() => {
        setNewBlog({title: '', content: '', author: 'Admin'})
        loadDashboardData()
        alert('Blog post added!')
      })
      .catch(err => {
        console.error('Error adding blog:', err)
        const errorMsg = err.response?.data?.error || err.message || 'Unknown error'
        alert('Error adding blog: ' + errorMsg)
      })
  }

  const addTestimonial = () => {
    api.post('/testimonials', newTestimonial)
      .then(() => {
        setNewTestimonial({client_name: '', company: '', text: '', rating: 5})
        loadDashboardData()
        alert('Testimonial added!')
      })
      .catch(err => {
        console.error('Error adding testimonial:', err)
        const errorMsg = err.response?.data?.error || err.message || 'Unknown error'
        alert('Error adding testimonial: ' + errorMsg)
      })
  }

  const addJob = () => {
    const requirements = newJob.requirements.split('\n').filter(r => r.trim())
    api.post('/jobs', { ...newJob, requirements })
      .then(() => {
        setNewJob({title: '', description: '', requirements: '', location: 'Remote', type: 'Full-time'})
        loadDashboardData()
        alert('Job posted!')
      })
      .catch(err => {
        console.error('Error adding job:', err)
        const errorMsg = err.response?.data?.error || err.message || 'Unknown error'
        alert('Error adding job: ' + errorMsg)
      })
  }

  const analyzeResume = (appId) => {
    api.get(`/applications/${appId}/analyze`)
      .then(r => {
        alert(JSON.stringify(r.data.analysis, null, 2))
      })
      .catch(err => alert('Error: ' + err.message))
  }

  const filterApplications = () => {
    return applications.filter(app => {
      if (!app.ai_analysis) return true
      
      const score = app.ai_analysis.job_fit_score || 0
      if (score < resumeFilter.minScore) return false
      
      if (resumeFilter.skills) {
        const filterSkills = resumeFilter.skills.toLowerCase().split(',').map(s => s.trim())
        const appSkills = (app.ai_analysis.skills_extracted || []).map(s => s.toLowerCase())
        const hasSkill = filterSkills.some(fs => appSkills.some(as => as.includes(fs)))
        if (!hasSkill) return false
      }
      
      if (resumeFilter.experience) {
        const minExp = parseInt(resumeFilter.experience)
        if (isNaN(minExp)) return true
        const appExp = app.ai_analysis.experience_years || 0
        if (appExp < minExp) return false
      }
      
      return true
    })
  }

  if (!authenticated) {
    return (
      <div className="container" style={{maxWidth: '400px', margin: '100px auto', padding: '0 24px'}}>
        <div className="card" style={{background: 'white', padding: '32px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
          <h2 style={{textAlign: 'center', marginBottom: '24px'}}>Admin Login</h2>
          <form onSubmit={handleLogin} style={{display: 'grid', gap: '16px'}}>
            <div>
              <label style={{display: 'block', marginBottom: '6px', fontWeight: '500'}}>Username</label>
              <input
                style={{width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px'}}
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{display: 'block', marginBottom: '6px', fontWeight: '500'}}>Password</label>
              <input
                type="password"
                style={{width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px'}}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <div style={{color: '#ef4444', fontSize: '0.9rem'}}>{error}</div>}
            <button
              type="submit"
              disabled={loading}
              style={{
                background: loading ? '#9ca3af' : '#2563eb',
                color: 'white',
                border: 'none',
                padding: '12px',
                borderRadius: '6px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: '500'
              }}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          <p style={{marginTop: '16px', fontSize: '0.85rem', color: '#6b7280', textAlign: 'center'}}>
            Default: admin / admin123
          </p>
        </div>
      </div>
    )
  }

  const tabButton = (name, label) => (
    <button
      onClick={() => setActiveTab(name)}
      style={{
        background: activeTab === name ? '#2563eb' : 'transparent',
        color: activeTab === name ? 'white' : '#6b7280',
        border: 'none',
        padding: '10px 20px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: activeTab === name ? '500' : 'normal'
      }}
    >
      {label}
    </button>
  )

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontFamily: 'inherit'
  }

  return (
    <div className="container" style={{maxWidth: '1400px', margin: '48px auto', padding: '0 24px'}}>
      <h1>Admin Dashboard</h1>
      
      <div style={{display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '32px', borderBottom: '1px solid #e5e7eb', paddingBottom: '16px'}}>
        {tabButton('analytics', '📊 Analytics')}
        {tabButton('contacts', '📬 Contacts')}
        {tabButton('applications', '👥 Applications')}
        {tabButton('projects', '🚀 Projects')}
        {tabButton('blog', '📝 Blog')}
        {tabButton('testimonials', '⭐ Testimonials')}
        {tabButton('jobs', '💼 Jobs')}
      </div>

      {activeTab === 'analytics' && analytics && (
        <div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px'}}>
            <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
              <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#2563eb'}}>{analytics.analytics.visits}</div>
              <div style={{color: '#6b7280'}}>Total Visits</div>
            </div>
            <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
              <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#10b981'}}>{analytics.analytics.contact_submissions}</div>
              <div style={{color: '#6b7280'}}>Contact Forms</div>
            </div>
            <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
              <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b'}}>{analytics.analytics.job_applications}</div>
              <div style={{color: '#6b7280'}}>Job Applications</div>
            </div>
            <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
              <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6'}}>{analytics.total_projects}</div>
              <div style={{color: '#6b7280'}}>Projects</div>
            </div>
          </div>

          <div className="card" style={{background: '#f0fdf4', padding: '24px', borderRadius: '8px', border: '1px solid #86efac'}}>
            <h3 style={{margin: '0 0 12px 0'}}>🤖 AI Insights</h3>
            <p style={{margin: 0, lineHeight: '1.6'}}>{analytics.ai_summary}</p>
          </div>
        </div>
      )}

      {activeTab === 'contacts' && (
        <div>
          <h2>Contact Submissions ({contacts.length})</h2>
          {contacts.length === 0 && <p>No contacts yet.</p>}
          <div style={{display: 'grid', gap: '16px'}}>
            {contacts.map(c => (
              <div key={c.id} className="card" style={{background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '12px'}}>
                  <strong>{c.name}</strong>
                  <span style={{color: '#6b7280', fontSize: '0.9rem'}}>{new Date(c.date).toLocaleString()}</span>
                </div>
                <div style={{color: '#6b7280', marginBottom: '8px'}}>{c.email}</div>
                <div>{c.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'applications' && (
        <div>
          <h2>Job Applications ({applications.length})</h2>
          
          {/* Resume Filter */}
          <div className="card" style={{background: '#eff6ff', padding: '20px', borderRadius: '8px', marginBottom: '24px'}}>
            <h3 style={{margin: '0 0 16px 0'}}>🔍 Resume Filter</h3>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px'}}>
              <div>
                <label style={{display: 'block', marginBottom: '4px', fontSize: '0.9rem'}}>Min Job Fit Score (%)</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={resumeFilter.minScore}
                  onChange={e => setResumeFilter({...resumeFilter, minScore: parseInt(e.target.value) || 0})}
                  placeholder="0-100"
                />
              </div>
              <div>
                <label style={{display: 'block', marginBottom: '4px', fontSize: '0.9rem'}}>Required Skills (comma-separated)</label>
                <input
                  style={inputStyle}
                  value={resumeFilter.skills}
                  onChange={e => setResumeFilter({...resumeFilter, skills: e.target.value})}
                  placeholder="e.g. React, Python"
                />
              </div>
              <div>
                <label style={{display: 'block', marginBottom: '4px', fontSize: '0.9rem'}}>Min Years Experience</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={resumeFilter.experience}
                  onChange={e => setResumeFilter({...resumeFilter, experience: e.target.value})}
                  placeholder="0"
                />
              </div>
            </div>
            <div style={{marginTop: '12px', fontSize: '0.9rem', color: '#6b7280'}}>
              Showing {filterApplications().length} of {applications.length} applications
            </div>
          </div>

          {applications.length === 0 && <p>No applications yet.</p>}
          <div style={{display: 'grid', gap: '16px'}}>
            {filterApplications().map(app => (
              <div key={app.id} className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px'}}>
                  <div>
                    <h3 style={{margin: '0 0 4px 0'}}>{app.name}</h3>
                    <div style={{color: '#6b7280', fontSize: '0.9rem'}}>Applied for: {app.job_title}</div>
                  </div>
                  {app.ai_analysis && (
                    <div style={{
                      background: app.ai_analysis.job_fit_score >= 70 ? '#dcfce7' : '#fef3c7',
                      color: app.ai_analysis.job_fit_score >= 70 ? '#166534' : '#92400e',
                      padding: '6px 12px',
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}>
                      {app.ai_analysis.job_fit_score}% Match
                    </div>
                  )}
                </div>

                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px'}}>
                  <div>
                    <strong style={{fontSize: '0.9rem'}}>Contact:</strong>
                    <div style={{fontSize: '0.9rem', color: '#6b7280'}}>{app.email}</div>
                    <div style={{fontSize: '0.9rem', color: '#6b7280'}}>{app.phone}</div>
                  </div>
                  <div>
                    <strong style={{fontSize: '0.9rem'}}>Applied:</strong>
                    <div style={{fontSize: '0.9rem', color: '#6b7280'}}>{new Date(app.date).toLocaleDateString()}</div>
                  </div>
                </div>

                {app.resume_data && app.resume_data.skills && app.resume_data.skills.length > 0 && (
                  <div style={{marginBottom: '12px'}}>
                    <strong style={{fontSize: '0.9rem'}}>Skills:</strong>
                    <div style={{display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px'}}>
                      {app.resume_data.skills.map(skill => (
                        <span key={skill} style={{
                          background: '#eff6ff',
                          color: '#1e40af',
                          padding: '4px 10px',
                          borderRadius: '10px',
                          fontSize: '0.8rem'
                        }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {app.ai_analysis && (
                  <div style={{background: '#f9fafb', padding: '12px', borderRadius: '6px', marginTop: '12px'}}>
                    <strong style={{fontSize: '0.9rem'}}>AI Analysis:</strong>
                    <div style={{fontSize: '0.85rem', color: '#6b7280', marginTop: '6px'}}>
                      Experience: {app.ai_analysis.experience_years} years | Education: {app.ai_analysis.education}
                    </div>
                    {app.ai_analysis.suggestions && app.ai_analysis.suggestions.length > 0 && (
                      <div style={{marginTop: '8px', fontSize: '0.85rem'}}>
                        <em>Suggestions: {app.ai_analysis.suggestions.join(', ')}</em>
                      </div>
                    )}
                  </div>
                )}

                <button
                  onClick={() => analyzeResume(app.id)}
                  style={{
                    background: '#6b7280',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    marginTop: '12px'
                  }}
                >
                  🤖 Re-analyze Resume
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'projects' && (
        <div>
          <h2>Manage Projects</h2>
          <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '24px'}}>
            <h3>Add New Project</h3>
            <div style={{display: 'grid', gap: '12px', marginTop: '16px'}}>
              <input style={inputStyle} placeholder="Title" value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} />
              <textarea style={{...inputStyle, minHeight: '80px'}} placeholder="Description" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} />
              <input style={inputStyle} placeholder="Tags (comma-separated)" value={newProject.tags} onChange={e => setNewProject({...newProject, tags: e.target.value})} />
              <button onClick={addProject} style={{background: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer'}}>Add Project</button>
            </div>
          </div>
          <div><strong>{projects.length} projects</strong></div>
        </div>
      )}

      {activeTab === 'blog' && (
        <div>
          <h2>Manage Blog</h2>
          <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '24px'}}>
            <h3>Add New Post</h3>
            <div style={{display: 'grid', gap: '12px', marginTop: '16px'}}>
              <input style={inputStyle} placeholder="Title" value={newBlog.title} onChange={e => setNewBlog({...newBlog, title: e.target.value})} />
              <textarea style={{...inputStyle, minHeight: '120px'}} placeholder="Content" value={newBlog.content} onChange={e => setNewBlog({...newBlog, content: e.target.value})} />
              <input style={inputStyle} placeholder="Author" value={newBlog.author} onChange={e => setNewBlog({...newBlog, author: e.target.value})} />
              <button onClick={addBlog} style={{background: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer'}}>Publish Post</button>
            </div>
          </div>
          <div><strong>{blogPosts.length} posts</strong></div>
        </div>
      )}

      {activeTab === 'testimonials' && (
        <div>
          <h2>Manage Testimonials</h2>
          <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '24px'}}>
            <h3>Add New Testimonial</h3>
            <div style={{display: 'grid', gap: '12px', marginTop: '16px'}}>
              <input style={inputStyle} placeholder="Client Name" value={newTestimonial.client_name} onChange={e => setNewTestimonial({...newTestimonial, client_name: e.target.value})} />
              <input style={inputStyle} placeholder="Company" value={newTestimonial.company} onChange={e => setNewTestimonial({...newTestimonial, company: e.target.value})} />
              <textarea style={{...inputStyle, minHeight: '80px'}} placeholder="Testimonial (or leave empty for AI generation)" value={newTestimonial.text} onChange={e => setNewTestimonial({...newTestimonial, text: e.target.value})} />
              <select style={inputStyle} value={newTestimonial.rating} onChange={e => setNewTestimonial({...newTestimonial, rating: parseInt(e.target.value)})}>
                {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Stars</option>)}
              </select>
              <button onClick={addTestimonial} style={{background: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer'}}>Add Testimonial</button>
            </div>
          </div>
          <div><strong>{testimonials.length} testimonials</strong></div>
        </div>
      )}

      {activeTab === 'jobs' && (
        <div>
          <h2>Manage Jobs</h2>
          <div className="card" style={{background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '24px'}}>
            <h3>Post New Job</h3>
            <div style={{display: 'grid', gap: '12px', marginTop: '16px'}}>
              <input style={inputStyle} placeholder="Job Title" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} />
              <textarea style={{...inputStyle, minHeight: '80px'}} placeholder="Description" value={newJob.description} onChange={e => setNewJob({...newJob, description: e.target.value})} />
              <textarea style={{...inputStyle, minHeight: '80px'}} placeholder="Requirements (one per line)" value={newJob.requirements} onChange={e => setNewJob({...newJob, requirements: e.target.value})} />
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
                <input style={inputStyle} placeholder="Location" value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} />
                <select style={inputStyle} value={newJob.type} onChange={e => setNewJob({...newJob, type: e.target.value})}>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                </select>
              </div>
              <button onClick={addJob} style={{background: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer'}}>Post Job</button>
            </div>
          </div>
          <div><strong>{jobs.length} jobs posted</strong></div>
        </div>
      )}
    </div>
  )
}
