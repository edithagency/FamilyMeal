import Anthropic from '@anthropic-ai/sdk'

export function createClient(apiKey) {
  const key = apiKey || import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!key) throw new Error('Clé API manquante. Configurez-la dans Paramètres → 🔑 API.')
  return new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true })
}

// Build full member context from profile preferences (no quiz needed)
function buildMemberContext(members) {
  const adultes = members.filter(m => m.age === 'adulte').length
  const enfants = members.filter(m => m.age === 'enfant').length
  const seniors = members.filter(m => m.age === 'senior').length

  const restrictions = members
    .filter(m => m.restrictions?.length)
    .map(m => `${m.name}: ${m.restrictions.join(', ')}`)
    .join('; ') || 'aucune'

  const hatedFoods = members
    .filter(m => m.hatedFoods?.trim())
    .map(m => `${m.name} déteste: ${m.hatedFoods}`)
    .join('; ') || 'aucun'

  const caloriesInfo = members
    .filter(m => m.calories)
    .map(m => `${m.name}: ~${m.calories} kcal/jour`)
    .join('; ') || 'standard'

  // Rich preferences from profile
  const prefs = members.map(m => {
    const parts = []
    if (m.meatFreq && m.meatFreq !== 'parfois') parts.push(`viande ${m.meatFreq}`)
    if (m.fishFreq && m.fishFreq !== 'parfois') parts.push(`poisson ${m.fishFreq}`)
    if (m.veggieLevel && m.veggieLevel !== 'modéré') parts.push(`légumes: ${m.veggieLevel}`)
    if (m.sweetLevel && m.sweetLevel !== 'modéré') parts.push(`sucré: ${m.sweetLevel}`)
    if (m.proteinLevel && m.proteinLevel !== 'normal') parts.push(`protéines: ${m.proteinLevel}`)
    if (m.portionSize && m.portionSize !== 'normale') parts.push(`portions: ${m.portionSize}`)
    if (m.cuisines?.length) parts.push(`cuisines préférées: ${m.cuisines.join(', ')}`)
    if (m.cookingMood && m.cookingMood !== 'équilibré') parts.push(`humeur: ${m.cookingMood}`)
    if (m.cravings) parts.push(`envies du moment: ${m.cravings}`)
    if (m.notes) parts.push(`notes: ${m.notes}`)
    return parts.length ? `${m.name} (${m.age}): ${parts.join(', ')}` : `${m.name} (${m.age})`
  }).join('\n')

  return { adultes, enfants, seniors, restrictions, hatedFoods, caloriesInfo, prefs }
}

export async function generateMealPlan({ members, presences, weeklyBudget, previousMealPlan, apiKey }) {
  const client = createClient(apiKey)
  const month = new Date().toLocaleString('fr-FR', { month: 'long' })
  const { adultes, enfants, seniors, restrictions, hatedFoods, caloriesInfo, prefs } = buildMemberContext(members)

  const prevMeals = previousMealPlan && Object.keys(previousMealPlan).length > 0
    ? Object.values(previousMealPlan).flatMap(d => [d.midi, d.soir]).filter(Boolean).join(', ')
    : null

  const prompt = `Tu es un assistant culinaire familial expert.

FAMILLE : ${adultes} adulte(s), ${enfants} enfant(s), ${seniors} senior(s)
BUDGET : ${weeklyBudget}€/semaine | SAISON : ${month}
RESTRICTIONS : ${restrictions}
ALIMENTS DÉTESTÉS : ${hatedFoods}
BESOINS CALORIQUES : ${caloriesInfo}

PROFILS ET PRÉFÉRENCES :
${prefs}

${prevMeals ? `ÉVITER (semaine dernière) : ${prevMeals}` : ''}

Génère un plan 7 jours respectant les préférences individuelles. JSON :
{"lundi":{"midi":"...","soir":"..."},"mardi":{"midi":"...","soir":"..."},"mercredi":{"midi":"...","soir":"..."},"jeudi":{"midi":"...","soir":"..."},"vendredi":{"midi":"...","soir":"..."},"samedi":{"midi":"...","soir":"..."},"dimanche":{"midi":"...","soir":"..."}}

Règles : produits de saison, varié, adapté aux enfants, budget raisonnable, emojis dans les noms.
UNIQUEMENT le JSON valide, rien d'autre.`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].text.trim()
  return JSON.parse(text.replace(/^```json?\n?/, '').replace(/\n?```$/, ''))
}

export async function generateDayMeal({ day, members, weeklyBudget, existingPlan, apiKey }) {
  const client = createClient(apiKey)
  const month = new Date().toLocaleString('fr-FR', { month: 'long' })
  const { restrictions, hatedFoods, prefs } = buildMemberContext(members)

  const alreadyPlanned = Object.entries(existingPlan)
    .filter(([d]) => d !== day)
    .flatMap(([, meals]) => [meals?.midi, meals?.soir])
    .filter(Boolean)
    .join(', ') || 'aucun'

  const prompt = `Génère les repas pour ${day} uniquement.
${members.length} personnes, saison: ${month}, budget ~${Math.round(weeklyBudget / 7)}€/jour.
Restrictions: ${restrictions}. Détestés: ${hatedFoods}.
Préférences:\n${prefs}
Déjà prévu (ne pas répéter): ${alreadyPlanned}.

JSON: {"midi":"🍽️ ...","soir":"🍽️ ..."}
UNIQUEMENT le JSON.`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 120,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].text.trim()
  return JSON.parse(text.replace(/^```json?\n?/, '').replace(/\n?```$/, ''))
}

export async function generateTonightMeal({ members, weeklyBudget, tonightCount, apiKey }) {
  const client = createClient(apiKey)
  const month = new Date().toLocaleString('fr-FR', { month: 'long' })
  const { restrictions, hatedFoods, prefs } = buildMemberContext(members)
  const budget = Math.round(weeklyBudget / 14)

  const prompt = `Suggère 3 idées de repas pour ce soir.
${tonightCount} personne(s). Saison: ${month}. Budget ~${budget}€.
Restrictions: ${restrictions}. Détestés: ${hatedFoods}.
Préférences:\n${prefs}

JSON: ["🍝 ...", "🥘 ...", "🥗 ..."]
UNIQUEMENT le JSON.`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 150,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].text.trim()
  return JSON.parse(text.replace(/^```json?\n?/, '').replace(/\n?```$/, ''))
}

export async function generateShoppingList({ mealPlan, members, weeklyBudget, apiKey }) {
  const client = createClient(apiKey)

  const prompt = `Plan de repas : ${JSON.stringify(mealPlan)}
${members.length} personnes. Budget : ${weeklyBudget}€.

Liste de courses JSON :
[{"category":"🥦 Légumes","name":"Courgettes","qty":"3","estimatedPrice":1.50},...]

Catégories : "🥦 Légumes","🍎 Fruits","🥩 Viandes & Poissons","🥛 Produits frais","🧀 Fromages","🥚 Œufs","🥖 Boulangerie","🥫 Épicerie","🧃 Boissons","🧴 Hygiène & Autres"
estimatedPrice = prix estimé en euros. UNIQUEMENT le JSON (tableau).`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = response.content[0].text.trim()
  const items = JSON.parse(text.replace(/^```json?\n?/, '').replace(/\n?```$/, ''))
  return items.map((item, i) => ({ ...item, id: `ai_${i}_${Date.now()}`, checked: false }))
}
