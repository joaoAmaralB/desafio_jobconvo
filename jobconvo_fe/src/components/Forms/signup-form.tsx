import { api } from "@/axios"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { EducationSelectField } from "@/components/select-fields"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/AuthContext"
import { cn, showToast } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router"
import { z } from "zod"

const experienceSchema = z.object({
  companyName: z.string().min(1, "O nome da empresa é obrigatório"),
  position: z.string().min(1, "O cargo é obrigatório"),
  description: z.string().min(1, "A descrição é obrigatória"),
  startDate: z.string().min(1, "A data de início é obrigatória"),
  endDate: z.string().optional(),
  current: z.boolean().optional(),
})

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

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { refreshUser } = useAuth()
  const [searchParams] = useSearchParams()
  const userType =
    searchParams.get("userType") === "candidate" ? "candidate" : "company"
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const registerSchema = z
    .object({
      email: z.string().email("E-mail inválido"),
      password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
      confirmPassword: z.string(),
      companyName:
        userType === "company"
          ? z.string().min(1, "O nome da empresa é obrigatório")
          : z.string().optional(),
      lastEducation:
        userType === "candidate"
          ? z.string().min(1, "A escolaridade é obrigatória")
          : z.string().optional(),
      salaryExpectation:
        userType === "candidate"
          ? z.number().positive("A pretensão salarial é obrigatória")
          : z.number().optional(),
      experiences: z.array(experienceSchema).optional(),
    })
    .refine(
      (data: { password: string; confirmPassword: string }) =>
        data.password === data.confirmPassword,
      {
        message: "As senhas não coincidem",
        path: ["confirmPassword"],
      }
    )

  type RegisterFormData = z.infer<typeof registerSchema>

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      experiences: [],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "experiences",
  })

  const addExperience = () => {
    append({
      companyName: "",
      position: "",
      description: "",
      startDate: "",
      endDate: "",
      current: false,
    })
  }

  const registerUser = (data: RegisterFormData) => {
    setLoading(true)
    api
      .register({
        email: data.email,
        password: data.password,
        user_type: userType,
        company_name: data.companyName,
        last_education: data.lastEducation,
        salary_expectation: data.salaryExpectation,
        experiences: data.experiences?.map((experience) => ({
          company_name: experience.companyName,
          position: experience.position,
          description: experience.description,
          start_date: experience.startDate,
          end_date: experience.endDate || undefined,
          current: Boolean(experience.current),
        })),
      })
      .then(async () => {
        await refreshUser()
        setLoading(false)
        showToast("success", "Conta criada com sucesso!")
        navigate("/home")
      })
      .catch((error) => {
        let errorMessage = "Erro ao criar conta, tente novamente."

        if (error.response?.data?.message) {
          errorMessage = error.response.data.message
        }

        setLoading(false)
        showToast("error", errorMessage)
      })
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0">
          <form className="p-6 md:p-8" onSubmit={handleSubmit(registerUser)}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">
                  {userType === "candidate"
                    ? "Seja um Candidato"
                    : "Crie sua Empresa"}
                </h1>
                <p className="text-sm text-balance text-muted-foreground">
                  {userType === "candidate"
                    ? "Crie sua conta de candidato para se candidatar às vagas do desafio JobConvo."
                    : "Crie sua conta de empresa para publicar vagas e gerenciar candidaturas no desafio JobConvo."}
                </p>
              </div>

              {userType === "company" && (
                <Field>
                  <FieldLabel>Nome da Empresa</FieldLabel>
                  <Input
                    id="companyName"
                    type="text"
                    placeholder="Nome da Empresa"
                    required
                    {...register("companyName")}
                  />
                  {errors.companyName && (
                    <FieldDescription className="text-red-500">
                      {errors.companyName.message}
                    </FieldDescription>
                  )}
                </Field>
              )}

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@exemplo.com"
                  required
                  {...register("email")}
                />
                {errors.email && (
                  <FieldDescription className="text-red-500">
                    {errors.email.message}
                  </FieldDescription>
                )}
              </Field>

              <Field>
                <Field className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="password">Senha</FieldLabel>
                    <Input
                      id="password"
                      type="password"
                      required
                      {...register("password")}
                    />
                    {errors.password && (
                      <FieldDescription className="text-red-500">
                        {errors.password.message}
                      </FieldDescription>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirm-password">
                      Confirmar Senha
                    </FieldLabel>
                    <Input
                      id="confirm-password"
                      type="password"
                      required
                      {...register("confirmPassword")}
                    />
                    {errors.confirmPassword && (
                      <FieldDescription className="text-red-500">
                        {errors.confirmPassword.message}
                      </FieldDescription>
                    )}
                  </Field>
                </Field>
              </Field>

              {userType === "candidate" && (
                <>
                  <Field className="grid gap-4 md:grid-cols-2">
                    <EducationSelectField
                      id="lastEducation"
                      required
                      error={errors.lastEducation?.message}
                      {...register("lastEducation")}
                    />
                    <Field>
                      <FieldLabel htmlFor="salaryExpectation">
                        Pretensão salarial
                      </FieldLabel>
                      <Controller
                        control={control}
                        name="salaryExpectation"
                        render={({ field }) => (
                          <Input
                            id="salaryExpectation"
                            inputMode="numeric"
                            required
                            value={formatCurrency(field.value)}
                            onBlur={field.onBlur}
                            onChange={(event) =>
                              field.onChange(parseCurrency(event.target.value))
                            }
                          />
                        )}
                      />
                      {errors.salaryExpectation && (
                        <FieldDescription className="text-red-500">
                          {errors.salaryExpectation.message}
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
                        onClick={addExperience}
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
                              {...register(`experiences.${index}.companyName`)}
                            />
                            {errors.experiences?.[index]?.companyName && (
                              <FieldDescription className="text-red-500">
                                {
                                  errors.experiences[index]?.companyName
                                    ?.message
                                }
                              </FieldDescription>
                            )}
                          </Field>
                          <Field>
                            <FieldLabel>Cargo</FieldLabel>
                            <Input
                              {...register(`experiences.${index}.position`)}
                            />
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
                              {...register(`experiences.${index}.startDate`)}
                            />
                            {errors.experiences?.[index]?.startDate && (
                              <FieldDescription className="text-red-500">
                                {errors.experiences[index]?.startDate?.message}
                              </FieldDescription>
                            )}
                          </Field>
                          <Field>
                            <FieldLabel>Fim</FieldLabel>
                            <Input
                              type="date"
                              {...register(`experiences.${index}.endDate`)}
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

              <Field>
                <Button type="submit" loading={loading}>
                  Criar Conta
                </Button>
              </Field>
              <FieldDescription className="text-center">
                Já tem uma conta?{" "}
                <Link to={`/login?userType=${userType}`}>Entrar</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
