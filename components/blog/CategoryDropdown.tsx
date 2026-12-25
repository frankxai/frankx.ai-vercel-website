'use client'

interface CategoryDropdownProps {
  categories: string[]
  selectedCategory: string | null
  onSelectCategory: (category: string | null) => void
  totalPosts: number
  getCategoryCount: (category: string) => number
}

export default function CategoryDropdown({
  categories, selectedCategory, onSelectCategory, totalPosts, getCategoryCount,
}: CategoryDropdownProps) {
  return (
    <label className="min-w-0 max-w-full">
      <span className="sr-only">Filter articles by topic</span>
      <select
        className="min-h-12 w-full max-w-[22rem] truncate rounded-xl border border-white/25 bg-[#131417] px-4 py-2 text-base text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        value={selectedCategory ?? ''}
        onChange={event => onSelectCategory(event.currentTarget.value || null)}
      >
        <option value="">All topics ({totalPosts})</option>
        {categories.map(category => (
          <option key={category} value={category}>{category} ({getCategoryCount(category)})</option>
        ))}
      </select>
    </label>
  )
}
