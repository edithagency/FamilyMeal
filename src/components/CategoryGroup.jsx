import ShoppingItem from './ShoppingItem'

export default function CategoryGroup({ category, items, onToggle, onDelete, isManual }) {
  if (!items.length) return null

  return (
    <div className="mb-5">
      <h3 className="font-heading font-semibold text-green-800 text-sm mb-2 px-1">
        {category}
      </h3>
      <div className="flex flex-col gap-2">
        {items.map(item => (
          <ShoppingItem
            key={item.id}
            item={item}
            onToggle={onToggle}
            onDelete={onDelete}
            isManual={isManual}
          />
        ))}
      </div>
    </div>
  )
}
