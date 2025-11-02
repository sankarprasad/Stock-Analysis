import React from 'react'

export default function NumberCard({ label, value, small }) {
  return (
    <div className="bg-gray-50 rounded p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
      {small && <div className="text-sm text-gray-500 mt-1">{small}</div>}
    </div>
  )
}
