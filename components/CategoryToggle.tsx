'use client'

import { Category } from '@/lib/supabase'

interface CategoryToggleProps {
  selected: Category
  onChange: (category: Category) => void
}

const categories: { value: Category; label: string; color: string }[] = [
  { value: 'all', label: 'ALL', color: 'bg-gray-600' },
  { value: 'personal', label: 'PERSONAL', color: 'bg-personal' },
  { value: 'renjoy', label: 'RENJOY', color: 'bg-renjoy' },
  { value: 'luminary', label: 'LUMINARY', color: 'bg-luminary' },
]

export default function CategoryToggle({ selected, onChange }: CategoryToggleProps) {
  return (
    <div className="flex items-center gap-2 p-1 bg-gray-800 rounded-lg">
      {categories.map((category) => (
        <button
          key={category.value}
          onClick={() => onChange(category.value)}
          className={`
            px-4 py-2 rounded-md font-semibold text-sm transition-all
            ${
              selected === category.value
                ? `${category.color} text-white shadow-lg scale-105`
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }
          `}
        >
          {category.label}
        </button>
      ))}
    </div>
  )
}
