import type * as React from "react"

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"

const selectClassName =
  "h-9 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

const educationLevels = [
  "Ensino Fundamental",
  "Ensino Médio",
  "Tecnólogo",
  "Ensino Superior",
  "Pós / MBA / Mestrado",
  "Doutorado",
]

const salaryRanges = [
  "Até R$ 1.000,00",
  "De R$ 1.000,00 a R$ 2.000,00",
  "De R$ 2.000,00 a R$ 3.000,00",
  "Acima de R$ 3.000,00",
]

type SelectFieldProps = React.ComponentProps<"select"> & {
  error?: React.ReactNode
  label: string
  options: string[]
  placeholder?: string
}

function SelectField({
  error,
  id,
  label,
  options,
  placeholder = "Selecione",
  ...props
}: SelectFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <select id={id} className={selectClassName} {...props}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && (
        <FieldDescription className="text-red-500">{error}</FieldDescription>
      )}
    </Field>
  )
}

export function EducationSelectField(
  props: Omit<SelectFieldProps, "label" | "options">
) {
  return (
    <SelectField label="Escolaridade" options={educationLevels} {...props} />
  )
}

export function SalaryRangeSelectField(
  props: Omit<SelectFieldProps, "label" | "options">
) {
  return (
    <SelectField label="Faixa salarial" options={salaryRanges} {...props} />
  )
}
