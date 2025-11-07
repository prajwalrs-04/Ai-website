import React, { useState, useEffect } from 'react'
import api from '../api'

export default function Blog(){
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [summarizing, setSummarizing] = useState(null)
  const [summaries, setSummaries] = useState({})

  useEffect(() => {
    api.get('/blog').then(r => {
      setPosts(r.data.posts || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleSummarize = (postId) => {
    setSummarizing(postId)
    api.get(`/blog/${postId}/summarize`).then(r => {
      setSummaries(prev => ({...prev, [postId]: r.data.summary}))
      setSummarizing(null)
    }).catch(() => setSummarizing(null))
  }

  return (
    <div className="container" style={{maxWidth: '900px', margin: '48px auto', padding: '0 24px'}}>
      <h1>Blog & News</h1>
      <p style={{color: '#6b7280', marginBottom: '32px'}}>
        Stay updated with the latest insights, trends, and news from Mastersolis.
      </p>

      {loading && <p>Loading posts...</p>}

      {!loading && posts.length === 0 && (
        <div className="card" style={{background: 'white', padding: '32px', borderRadius: '8px', textAlign: 'center'}}>
          <p>No blog posts yet. Check back soon!</p>
        </div>
      )}

      <div style={{display: 'flex', flexDirection: 'column', gap: '32px'}}>
        {posts.map(post => (
          <article key={post.id} className="card" style={{
            background: 'white',
            padding: '32px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{margin: '0 0 8px 0'}}>{post.title}</h2>
            <div style={{color: '#6b7280', fontSize: '0.9rem', marginBottom: '16px'}}>
              By {post.author} • {new Date(post.date).toLocaleDateString()}
            </div>
            
            <p style={{lineHeight: '1.8', whiteSpace: 'pre-wrap'}}>{post.content}</p>

            <div style={{marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #e5e7eb'}}>
              <button
                onClick={() => handleSummarize(post.id)}
                disabled={summarizing === post.id}
                style={{
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                {summarizing === post.id ? 'Summarizing...' : '✨ AI Summarize'}
              </button>

              {summaries[post.id] && (
                <div style={{
                  marginTop: '16px',
                  padding: '16px',
                  background: '#f0fdf4',
                  borderLeft: '4px solid #10b981',
                  borderRadius: '4px'
                }}>
                  <strong>AI Summary:</strong>
                  <p style={{margin: '8px 0 0 0'}}>{summaries[post.id]}</p>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
