'use client'

import { useState } from 'react'
import PostRows, { type PostRow } from './PostRows'

/** Every post, with a filter by category. The server HTML lists them all. */
const PostIndex: React.FC<{ posts: PostRow[] }> = ({ posts }) => {
  const [category, setCategory] = useState('all')
  const categories = ['all', ...new Set(posts.map(post => post.category))]
  const shown = posts.filter(
    post => category === 'all' || post.category === category
  )

  return (
    <div className="section">
      <div className="sheet">
        <div
          className="filter flex flex-wrap border-b border-line px-[var(--gutter)] py-5 pl-[calc(var(--gutter)+1px)]"
          role="group"
          aria-label="Filter posts by category"
        >
          {categories.map(name => (
            <button
              key={name}
              type="button"
              aria-pressed={name === category}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">
          {shown.length} posts shown
        </p>
        <PostRows posts={shown} as="h2" />
      </div>
    </div>
  )
}

export default PostIndex
