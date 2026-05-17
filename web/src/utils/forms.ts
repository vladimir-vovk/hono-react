import { createFormHook, createFormHookContexts } from '@tanstack/react-form'

import { NumberField, SubmitButton, TextField } from '@/ui'

const { fieldContext, useFieldContext, formContext, useFormContext } = createFormHookContexts()
export { useFieldContext, useFormContext }

export const { useAppForm } = createFormHook({
  fieldComponents: {
    TextField,
    NumberField
  },
  formComponents: {
    SubmitButton
  },
  fieldContext,
  formContext
})
