import { api, type ProfileData } from "@/axios"
import { EducationSelectField } from "@/components/select-fields"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { showToast } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { useCallback, useEffect, useState } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { z } from "zod"

const experienceSchema = z.object({
  company_name: z.string().min(1, "O nome da empresa é obrigatório"),
  position: z.string().min(1, "O cargo é obrigatório"),
  description: z.string().min(1, "A descrição é obrigatória"),
  start_date: z.string().min(1, "A data de início é obrigatória"),
  end_date: z.string().optional(),
  current: z.boolean().optional(),
})

const accountSchema = z.object({
  company_name: z.string().optional(),
  last_education: z.string().optional(),
  salary_expectation: z.number().optional(),
  experiences: z.array(experienceSchema).optional(),
})

type AccountFormData = z.infer<typeof accountSchema>

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

function formatCurrency(value?: number) {
  if (value === undefined || Number.isNaN(value)) {
    return ""
  }

  return currencyFormatter.format(value)
}

function parseCurrency(value: string) {
  const digits = value.replace(/\D/g, "")

  return Number(digits) / 100
}

function toFormData(profile: ProfileData): AccountFormData {
  return {
    company_name: profile.company_name ?? "",
    last_education: profile.last_education ?? "",
    salary_expectation: profile.salary_expectation
      ? Number(profile.salary_expectation)
      : undefined,
    experiences:
      profile.experiences?.map((experience) => ({
        company_name: experience.company_name,
        position: experience.position,
        description: experience.description,
        start_date: experience.start_date,
        end_date: experience.end_date ?? "",
        current: Boolean(experience.current),
      })) ?? [],
  }
}

export default function Account() {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      company_name: "",
      last_education: "",
      experiences: [],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "experiences",
  })

  const isCompany = profile?.user_type === "company"
  const isCandidate = profile?.user_type === "candidate"

  const applyProfile = useCallback((profileData: ProfileData) => {
    setProfile(profileData)
    reset(toFormData(profileData))
  }, [reset])

  const getAccountInfo = () => {
    setLoading(true)
    api
      .getProfile()
      .then((response) => {
        applyProfile(response.data)
      })
      .catch(() => {
        showToast("error", "Erro ao carregar informações da conta")
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const updateAccount = (data: AccountFormData) => {
    if (!profile) {
      return
    }

    setSaving(true)

    api
      .updateProfile(
        profile.user_type === "company"
          ? {
              company_name: data.company_name,
            }
          : {
              last_education: data.last_education,
              salary_expectation: data.salary_expectation,
              experiences: data.experiences?.map((experience) => ({
                company_name: experience.company_name,
                position: experience.position,
                description: experience.description,
                start_date: experience.start_date,
                end_date: experience.end_date || null,
                current: Boolean(experience.current),
              })),
            }
      )
      .then(() => {
        showToast("success", "Conta atualizada com sucesso!")
        getAccountInfo()
      })
      .catch(() => {
        showToast("error", "Erro ao atualizar conta")
      })
      .finally(() => {
        setSaving(false)
      })
  }

  useEffect(() => {
    let isMounted = true

    api
      .getProfile()
      .then((response) => {
        if (isMounted) {
          applyProfile(response.data)
        }
      })
      .catch(() => {
        if (isMounted) {
          showToast("error", "Erro ao carregar informações da conta")
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [applyProfile])

  if (loading) {
    return <div className="p-4">Carregando...</div>
  }

  if (!profile) {
    return <div className="p-4">Não foi possível carregar sua conta.</div>
  }

  return (
    <div className="mx-auto w-full max-w-3xl p-4">
      <div>
        <h1 className="text-xl font-semibold">Minha Conta</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie as informações do seu perfil.
        </p>
      </div>
      <Separator className="my-4" />

      <form className="space-y-6" onSubmit={handleSubmit(updateAccount)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email cadastrado</FieldLabel>
            <Input id="email" value={profile.email} disabled readOnly />
          </Field>

          {isCompany && (
            <Field>
              <FieldLabel htmlFor="company_name">Nome da Companhia</FieldLabel>
              <Input
                id="company_name"
                placeholder="Nome da companhia"
                {...register("company_name")}
              />
              {errors.company_name && (
                <FieldDescription className="text-red-500">
                  {errors.company_name.message}
                </FieldDescription>
              )}
            </Field>
          )}

          {isCandidate && (
            <>
              <Field className="grid gap-4 md:grid-cols-2">
                <EducationSelectField
                  id="last_education"
                  error={errors.last_education?.message}
                  {...register("last_education")}
                />

                <Field>
                  <FieldLabel htmlFor="salary_expectation">
                    Pretensão salarial
                  </FieldLabel>
                  <Controller
                    control={control}
                    name="salary_expectation"
                    render={({ field }) => (
                      <Input
                        id="salary_expectation"
                        inputMode="numeric"
                        value={formatCurrency(field.value)}
                        onBlur={field.onBlur}
                        onChange={(event) =>
                          field.onChange(parseCurrency(event.target.value))
                        }
                      />
                    )}
                  />
                  {errors.salary_expectation && (
                    <FieldDescription className="text-red-500">
                      {errors.salary_expectation.message}
                    </FieldDescription>
                  )}
                </Field>
              </Field>

              <Field className="gap-3">
                <div className="flex items-center justify-between gap-3">
                  <FieldLabel>Experiências</FieldLabel>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      append({
                        company_name: "",
                        position: "",
                        description: "",
                        start_date: "",
                        end_date: "",
                        current: false,
                      })
                    }
                  >
                    Adicionar
                  </Button>
                </div>

                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="grid gap-3 border border-border p-3"
                  >
                    <div className="grid gap-3 md:grid-cols-2">
                      <Field>
                        <FieldLabel>Empresa</FieldLabel>
                        <Input
                          {...register(`experiences.${index}.company_name`)}
                        />
                        {errors.experiences?.[index]?.company_name && (
                          <FieldDescription className="text-red-500">
                            {
                              errors.experiences[index]?.company_name
                                ?.message
                            }
                          </FieldDescription>
                        )}
                      </Field>
                      <Field>
                        <FieldLabel>Cargo</FieldLabel>
                        <Input {...register(`experiences.${index}.position`)} />
                        {errors.experiences?.[index]?.position && (
                          <FieldDescription className="text-red-500">
                            {errors.experiences[index]?.position?.message}
                          </FieldDescription>
                        )}
                      </Field>
                    </div>

                    <Field>
                      <FieldLabel>Descrição</FieldLabel>
                      <Textarea
                        {...register(`experiences.${index}.description`)}
                      />
                      {errors.experiences?.[index]?.description && (
                        <FieldDescription className="text-red-500">
                          {errors.experiences[index]?.description?.message}
                        </FieldDescription>
                      )}
                    </Field>

                    <div className="grid gap-3 md:grid-cols-2">
                      <Field>
                        <FieldLabel>Início</FieldLabel>
                        <Input
                          type="date"
                          {...register(`experiences.${index}.start_date`)}
                        />
                        {errors.experiences?.[index]?.start_date && (
                          <FieldDescription className="text-red-500">
                            {errors.experiences[index]?.start_date?.message}
                          </FieldDescription>
                        )}
                      </Field>
                      <Field>
                        <FieldLabel>Fim</FieldLabel>
                        <Input
                          type="date"
                          {...register(`experiences.${index}.end_date`)}
                        />
                      </Field>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          {...register(`experiences.${index}.current`)}
                        />
                        Trabalho atual
                      </label>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => remove(index)}
                      >
                        Remover
                      </Button>
                    </div>
                  </div>
                ))}
              </Field>
            </>
          )}
        </FieldGroup>

        <div className="flex justify-end">
          <Button type="submit" loading={saving} disabled={!isDirty}>
            Salvar
          </Button>
        </div>
      </form>
    </div>
  )
}
