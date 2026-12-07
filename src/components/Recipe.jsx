import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { suggestRecipe } from '@/lib/ai'



const Recipe = ({ items }) => {
  const [recipe, setRecipe] = useState(null)
  const [shown, setShown] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [empty, setEmpty] = useState(false)

  useEffect(() => {
    suggestRecipe(items, [])
      .then((result) => {
        if (result === null) {
          setEmpty(true)
        } else {
          setRecipe(result)

          if (result.found) {
            setShown([result.name])
          }
        }
      })
      .catch(() => setError('Could not get a recipe. Try again.'))
      .finally(() => setLoading(false))

  }, [])

  const handleTryAnother = async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await suggestRecipe(items, shown)
      setRecipe(result)

      if (result.found) {
        setShown([...shown, result.name])
      }

    } catch {
      setError('Could not get a recipe. Try again.')

    } finally {
      setLoading(false)
    }
  }

  if (empty) {
    return (
      <p className="px-4 py-10 text-center text-muted-foreground">
        Add some items to your fridge first.
      </p>
    )
  }

  return (
    <div className="flex min-h-full flex-col gap-3 px-4 pb-4">
      {loading && (
        <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
          <Loader2 className="size-8 animate-spin" />
          <p>Finding a recipe…</p>
        </div>
      )}

      {!loading && error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!loading && recipe && !recipe.found && (
        <p className="py-10 text-center text-muted-foreground">
          No sensible recipe from these items.
        </p>
      )}

      {!loading && recipe && recipe.found && (
        <>
          <div>
            <h2 className="text-lg font-semibold">{recipe.name}</h2>
            <p className="text-sm text-muted-foreground">
              {recipe.minutes} min · Uses: {recipe.uses.join(', ')}
            </p>
          </div>

          <div>
            <h3 className="mb-1 font-medium">Ingredients</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {recipe.ingredients.map((ingredient) => (
                <li key={ingredient}>{ingredient}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-1 font-medium">Steps</h3>
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              {recipe.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </>
      )}

      {!loading && (
        <Button variant="outline" className="mt-auto w-full" onClick={handleTryAnother}>
          {error ? 'Try again' : 'Try another'}
        </Button>
      )}
    </div>
  )
}

export default Recipe
