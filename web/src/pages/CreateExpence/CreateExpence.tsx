import { revalidateLogic } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { z } from 'zod'

import { api, useAppForm } from '@/utils'

export const CreateExpence = () => {
  const navigate = useNavigate()

  const form = useAppForm({
    defaultValues: {
      title: '',
      amount: 0
    },
    validators: {
      onDynamic: z.object({
        title: z.string().min(3),
        amount: z.number().positive()
      })
    },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value }) => {
      const res = await api.v1.expences.$post({ json: value })
      if (!res.ok) {
        throw new Error('server error')
      }

      navigate({ to: '/expences' })
    }
  })

  return (
    <div className="p-2">
      <h1>Create Expence</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.AppField name="title">
          {(field) => <field.TextField id="title" label="Title" />}
        </form.AppField>
        <form.AppField name="amount">
          {(field) => <field.NumberField id="amount" label="Amount" />}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton label="Create Expence" />
        </form.AppForm>
      </form>
    </div>
  )
}
