const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'openai/gpt-oss-120b'



const askGroq = async (prompt) => {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!response.ok) {
    throw new Error(`Groq error ${response.status}`)
  }

  const data = await response.json()
  return JSON.parse(data.choices[0].message.content)
}

// exclude needed for 'try another' button to suggest another recipe
// that means that prev one should be excluded
const buildRecipePrompt = (items, exclude) => {
  const lines = [
    'Suggest one recipe for a home cook.',
    '',
    'Fridge items (name | category | days left | opened | priority):',
  ]

  for (const item of items.slice(0, 15)) {
    const opened = item.opened ? 'opened' : 'not opened'
    const priority = item.priority ? 'PRIORITY' : '-'
    lines.push(`- ${item.name} | ${item.category} | ${item.days_left} | ${opened} | ${priority}`)
  }

  lines.push(
    '',
    'Rules:',
    '- Use mainly the fridge items. Include as many PRIORITY items as sensibly fit, they will be wasted soon.',
    '- You may also use these pantry staples: salt, pepper, cooking oil, water, sugar, flour.',
    '- Do not use any other ingredients.',
    '- Keep the steps short and simple.',
    '- If the items do not make a sensible meal, do not invent one. Answer with found set to false.',
  )

  if (exclude.length > 0) {
    lines.push(`- Do not suggest these recipes again: ${exclude.join(', ')}.`)
  }

  lines.push(
    '',
    'Answer only with JSON in one of these two shapes:',
    '{"found": true, "name": string, "minutes": number, "uses": [names of the fridge items used], "ingredients": [strings with amounts], "steps": [strings]}',
    '{"found": false}',
  )

  return lines.join('\n')
}

const buildShelfLifePrompt = (item) => {
  const lines = [
    'Estimate how many days this food stays safe to eat, counting from today.',
    '',
    `Product: ${item.name}`,
    `Category: ${item.category}`,
    '',
    item.opened
      ? 'Assume it was opened today and is stored in a fridge at 4 °C.'
      : 'Assume it was just bought and is unopened (leftovers: just cooked), stored in a fridge at 4 °C.',
    'Give a conservative food-safety estimate: when unsure, choose the shorter time.',
    'If the product name is not a recognisable food, do not guess. Answer with found set to false.',
    '',
    'Answer only with JSON in one of these two shapes:',
    '{"found": true, "days": number}',
    '{"found": false}',
  ]

  return lines.join('\n')
}

export default async (request) => {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const body = await request.json()

  if (body.task === 'recipe') {
    try {
      const recipe = await askGroq(buildRecipePrompt(body.items, body.exclude ?? []))
      return Response.json(recipe)

    } catch (error) {
      console.error(error)
      return Response.json({ error: 'Could not get a recipe' }, { status: 500 })

    }
  }

  if (body.task === 'shelf_life') {
    try {
      const result = await askGroq(buildShelfLifePrompt(body.item))

      if (!result.found) {
        return Response.json({ found: false })
      }

      if (!Number.isInteger(result.days) || result.days < 1) {
        throw new Error(`Invalid days: ${result.days}`)
      }

      return Response.json(result)

    } catch (error) {
      console.error(error)
      return Response.json({ error: 'Could not estimate the date' }, { status: 500 })

    }
  }

  return Response.json({ error: 'Unknown task' }, { status: 400 })
}
