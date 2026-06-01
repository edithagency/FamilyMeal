const MESSAGES = [
  '🤖 L\'IA cuisine votre plan...',
  '🥕 On épluche les légumes...',
  '🔥 Le four préchauffe...',
  '🧑‍🍳 Notre chef IA réfléchit...',
  '🌿 On choisit les produits de saison...',
]

export default function LoadingSpinner({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-green-100" />
        <div className="absolute inset-0 rounded-full border-4 border-green-500 border-t-transparent animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-2xl">
          🥦
        </div>
      </div>
      <p className="text-green-700 font-medium text-center">
        {message || MESSAGES[0]}
      </p>
    </div>
  )
}
