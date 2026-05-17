import { useStore } from '@tanstack/react-form'

import { Input } from '@/shadcn/components/ui/input'
import { Label } from '@/shadcn/components/ui/label'
import { useFieldContext } from '@/utils'

type Props = {
  id: string
  label: string
}

export const TextField = ({ id, label }: Props) => {
  const field = useFieldContext<string>()
  const errors = useStore(field.store, (state) => state.meta.errors)

  return (
    <>
      <Label htmlFor={id}>{label}</Label>
      <Input
        type="text"
        id={id}
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
      />
      {errors.map((error) => (
        <div key={error.path[0]} className="text-red-500">
          {error.message}
        </div>
      ))}
    </>
  )
}
