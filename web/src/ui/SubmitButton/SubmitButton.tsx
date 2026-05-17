import { Button } from '@/shadcn/components/ui/button'
import { useFormContext } from '@/utils'

type Props = {
  label: string
}

export const SubmitButton = ({ label }: Props) => {
  const form = useFormContext()

  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <Button disabled={isSubmitting} type="submit">
          {label}
        </Button>
      )}
    </form.Subscribe>
  )
}
