import React, { useState, useEffect } from 'react'
import api from '../api'

export default function ResumeBuilder({ job, onBack, onSubmitSuccess }){
  const [step, setStep] = useState(1) // 1: Form, 2: Review, 3: Submit
  const [loading, setLoading] = useState(false)
  
  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    summary: '',
    skills: [],
    experience: [],
    education: [],
    coverLetter: ''
  })

  const [skillInput, setSkillInput] = useState('')
  const [suggestedSkills, setSuggestedSkills] = useState([])

  useEffect(() => {
    // Get AI skill suggestions based on job
    if (job) {
      api.post('/resume/suggest-skills', { role: job.title })
        .then(r => setSuggestedSkills(r.data.skills || []))
        .catch(() => {})
    }
  }, [job])

  const addSkill = (skill) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData({...formData, skills: [...formData.skills, skill]})
      setSkillInput('')
    }
  }

  const removeSkill = (skill) => {
    setFormData({...formData, skills: formData.skills.filter(s => s !== skill)})
  }

  const addExperience = () => {
    setFormData({
      ...formData,
      experience: [...formData.experience, { company: '', role: '', duration: '', description: '' }]
    })
  }

  const updateExperience = (index, field, value) => {
    const newExp = [...formData.experience]
    newExp[index][field] = value
    setFormData({...formData, experience: newExp})
  }

  const addEducation = () => {
    setFormData({
      ...formData,
      education: [...formData.education, { institution: '', degree: '', year: '' }]
    })
  }

  const updateEducation = (index, field, value) => {
    const newEdu = [...formData.education]
    newEdu[index][field] = value
    setFormData({...formData, education: newEdu})
  }

  const handleSubmit = () => {
    setLoading(true)
    
    const application = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      cover_letter: formData.coverLetter,
      resume_data: {
        summary: formData.summary,
        skills: formData.skills,
        experience: formData.experience,
        education: formData.education
      }
    }

    api.post(`/jobs/${job.id}/apply`, application)
      .then(r => {
        alert(`Application submitted successfully!\n\n${r.data.ai_email}`)
        onSubmitSuccess()
      })
      .catch(err => {
        alert('Error submitting application: ' + (err.response?.data?.error || err.message))
      })
      .finally(() => setLoading(false))
  }

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '1rem',
    fontFamily: 'inherit'
  }

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontWeight: '500',
    color: '#374151'
  }

  return (
    <div className="container" style={{maxWidth: '800px', margin: '48px auto', padding: '0 24px'}}>
      <button onClick={onBack} style={{
        background: '#e5e7eb',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '6px',
        cursor: 'pointer',
        marginBottom: '24px'
      }}>
        ← Back to Jobs
      </button>

      <div className="card" style={{background: 'white', padding: '32px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
        <h2>Apply for: {job.title}</h2>
        <p style={{color: '#6b7280', marginBottom: '32px'}}>
          Build your resume and submit your application
        </p>

        {/* Progress Steps */}
        <div style={{display: 'flex', gap: '16px', marginBottom: '32px', justifyContent: 'center'}}>
          {[1,2,3].map(s => (
            <div key={s} style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: step >= s ? '#2563eb' : '#e5e7eb',
              color: step >= s ? 'white' : '#6b7280',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {s}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div>
            <h3>Personal Information</h3>
            <div style={{display: 'grid', gap: '16px'}}>
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input
                  style={inputStyle}
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="John Doe"
                />
              </div>

              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                <div>
                  <label style={labelStyle}>Email *</label>
                  <input
                    type="email"
                    style={inputStyle}
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Phone *</label>
                  <input
                    type="tel"
                    style={inputStyle}
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Professional Summary</label>
                <textarea
                  style={{...inputStyle, minHeight: '80px', resize: 'vertical'}}
                  value={formData.summary}
                  onChange={e => setFormData({...formData, summary: e.target.value})}
                  placeholder="Brief summary of your experience and goals..."
                />
              </div>

              <div>
                <label style={labelStyle}>Skills</label>
                <div style={{display: 'flex', gap: '8px', marginBottom: '8px'}}>
                  <input
                    style={{...inputStyle, flex: 1}}
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addSkill(skillInput))}
                    placeholder="Add a skill..."
                  />
                  <button
                    onClick={() => addSkill(skillInput)}
                    style={{
                      background: '#2563eb',
                      color: 'white',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Add
                  </button>
                </div>

                {suggestedSkills.length > 0 && (
                  <div style={{marginBottom: '12px'}}>
                    <small style={{color: '#6b7280'}}>✨ AI Suggestions:</small>
                    <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px'}}>
                      {suggestedSkills.map(skill => (
                        <button
                          key={skill}
                          onClick={() => addSkill(skill)}
                          style={{
                            background: '#eff6ff',
                            color: '#1e40af',
                            border: '1px solid #bfdbfe',
                            padding: '4px 12px',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '0.85rem'
                          }}
                        >
                          + {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                  {formData.skills.map(skill => (
                    <span key={skill} style={{
                      background: '#dcfce7',
                      color: '#166534',
                      padding: '6px 12px',
                      borderRadius: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      {skill}
                      <button
                        onClick={() => removeSkill(skill)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#166534',
                          cursor: 'pointer',
                          padding: 0,
                          fontSize: '1.2rem',
                          lineHeight: 1
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!formData.name || !formData.email || !formData.phone}
                style={{
                  background: formData.name && formData.email && formData.phone ? '#2563eb' : '#9ca3af',
                  color: 'white',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '6px',
                  cursor: formData.name && formData.email && formData.phone ? 'pointer' : 'not-allowed',
                  fontSize: '1rem',
                  fontWeight: '500',
                  marginTop: '16px'
                }}
              >
                Next: Experience & Education
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3>Experience & Education</h3>
            <div style={{display: 'grid', gap: '24px'}}>
              <div>
                <label style={{...labelStyle, marginBottom: '12px'}}>Work Experience</label>
                {formData.experience.map((exp, i) => (
                  <div key={i} style={{
                    padding: '16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    marginBottom: '12px'
                  }}>
                    <input
                      style={{...inputStyle, marginBottom: '8px'}}
                      value={exp.company}
                      onChange={e => updateExperience(i, 'company', e.target.value)}
                      placeholder="Company Name"
                    />
                    <input
                      style={{...inputStyle, marginBottom: '8px'}}
                      value={exp.role}
                      onChange={e => updateExperience(i, 'role', e.target.value)}
                      placeholder="Job Title"
                    />
                    <input
                      style={{...inputStyle, marginBottom: '8px'}}
                      value={exp.duration}
                      onChange={e => updateExperience(i, 'duration', e.target.value)}
                      placeholder="Duration (e.g., 2020-2023)"
                    />
                    <textarea
                      style={{...inputStyle, minHeight: '60px'}}
                      value={exp.description}
                      onChange={e => updateExperience(i, 'description', e.target.value)}
                      placeholder="Key achievements and responsibilities..."
                    />
                  </div>
                ))}
                <button
                  onClick={addExperience}
                  style={{
                    background: '#f3f4f6',
                    border: '1px dashed #9ca3af',
                    padding: '10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    width: '100%'
                  }}
                >
                  + Add Experience
                </button>
              </div>

              <div>
                <label style={{...labelStyle, marginBottom: '12px'}}>Education</label>
                {formData.education.map((edu, i) => (
                  <div key={i} style={{
                    padding: '16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    marginBottom: '12px'
                  }}>
                    <input
                      style={{...inputStyle, marginBottom: '8px'}}
                      value={edu.institution}
                      onChange={e => updateEducation(i, 'institution', e.target.value)}
                      placeholder="Institution Name"
                    />
                    <input
                      style={{...inputStyle, marginBottom: '8px'}}
                      value={edu.degree}
                      onChange={e => updateEducation(i, 'degree', e.target.value)}
                      placeholder="Degree/Certification"
                    />
                    <input
                      style={inputStyle}
                      value={edu.year}
                      onChange={e => updateEducation(i, 'year', e.target.value)}
                      placeholder="Year (e.g., 2020)"
                    />
                  </div>
                ))}
                <button
                  onClick={addEducation}
                  style={{
                    background: '#f3f4f6',
                    border: '1px dashed #9ca3af',
                    padding: '10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    width: '100%'
                  }}
                >
                  + Add Education
                </button>
              </div>

              <div>
                <label style={labelStyle}>Cover Letter (Optional)</label>
                <textarea
                  style={{...inputStyle, minHeight: '120px', resize: 'vertical'}}
                  value={formData.coverLetter}
                  onChange={e => setFormData({...formData, coverLetter: e.target.value})}
                  placeholder="Why are you interested in this position?..."
                />
              </div>

              <div style={{display: 'flex', gap: '12px'}}>
                <button
                  onClick={() => setStep(1)}
                  style={{
                    background: '#e5e7eb',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  style={{
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    flex: 1,
                    fontWeight: '500'
                  }}
                >
                  Review & Submit
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3>Review Your Application</h3>
            <div style={{background: '#f9fafb', padding: '24px', borderRadius: '6px', marginBottom: '24px'}}>
              <h4 style={{marginTop: 0}}>Personal Info</h4>
              <p><strong>Name:</strong> {formData.name}</p>
              <p><strong>Email:</strong> {formData.email}</p>
              <p><strong>Phone:</strong> {formData.phone}</p>
              {formData.summary && <p><strong>Summary:</strong> {formData.summary}</p>}

              {formData.skills.length > 0 && (
                <>
                  <h4>Skills</h4>
                  <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                    {formData.skills.map(s => (
                      <span key={s} style={{
                        background: '#dcfce7',
                        color: '#166534',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '0.85rem'
                      }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </>
              )}

              {formData.experience.length > 0 && (
                <>
                  <h4>Experience</h4>
                  {formData.experience.map((exp, i) => (
                    <div key={i} style={{marginBottom: '12px'}}>
                      <p style={{margin: '4px 0'}}><strong>{exp.role}</strong> at {exp.company}</p>
                      <p style={{margin: '4px 0', fontSize: '0.9rem', color: '#6b7280'}}>{exp.duration}</p>
                    </div>
                  ))}
                </>
              )}

              {formData.education.length > 0 && (
                <>
                  <h4>Education</h4>
                  {formData.education.map((edu, i) => (
                    <p key={i} style={{margin: '4px 0'}}>
                      {edu.degree} - {edu.institution} ({edu.year})
                    </p>
                  ))}
                </>
              )}
            </div>

            <div style={{display: 'flex', gap: '12px'}}>
              <button
                onClick={() => setStep(2)}
                style={{
                  background: '#e5e7eb',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  background: loading ? '#9ca3af' : '#10b981',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  flex: 1,
                  fontWeight: '500',
                  fontSize: '1rem'
                }}
              >
                {loading ? 'Submitting...' : '✓ Submit Application'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
