import { z } from 'zod'
import { parsePhoneNumbers } from './phones'
import { displayVillageName } from './village'

export const eventFormSchema = z.object({
  event_date: z
    .string()
    .min(1, 'required')
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00`)), 'required'),
  event_time: z.string().optional(),
  village_name: z.string().trim().min(1, 'required'),
  person_incharge: z.string().trim().min(1, 'required'),
  phone_input: z.string().superRefine((value, ctx) => {
    const parsed = parsePhoneNumbers(value)
    if (parsed.ok) return
    ctx.addIssue({
      code: 'custom',
      message: parsed.error === 'blank' ? 'blankPhone' : parsed.error === 'empty' ? 'required' : 'phone',
    })
  }),
  event_information: z.string().trim().min(1, 'required'),
  additional_details: z.string().optional(),
})

export type EventFormValues = z.infer<typeof eventFormSchema>

export function toEventInput(values: EventFormValues) {
  const phones = parsePhoneNumbers(values.phone_input)
  if (!phones.ok) {
    throw new Error('Invalid phone numbers')
  }

  return {
    event_date: values.event_date,
    event_time: values.event_time?.trim() ? values.event_time : null,
    village_name: displayVillageName(values.village_name),
    person_incharge: values.person_incharge.trim(),
    phone_numbers: phones.phones,
    event_information: values.event_information.trim(),
    additional_details: values.additional_details?.trim() ? values.additional_details.trim() : null,
  }
}
