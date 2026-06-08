import { api } from "@/axios"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/AuthContext"
import { cn, showToast } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router"
import { z } from "zod"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { refreshUser } = useAuth()
  const [searchParams] = useSearchParams()
  const userType =
    searchParams.get("userType") === "candidate" ? "candidate" : "company"
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const loginSchema = z.object({
    email: z.string().email("E-mail inválido"),
    password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const login = (data: z.infer<typeof loginSchema>) => {
    setLoading(true)

    api
      .login({
        email: data.email,
        password: data.password,
        user_type: userType,
      })
      .then(async () => {
        await refreshUser()
        setLoading(false)
        showToast("success", "Login realizado com sucesso!")
        navigate("/home")
      })
      .catch((error) => {
        setLoading(false)
        let errorMessage = "Erro ao realizar login!"

        if (error.response?.data?.message) {
          errorMessage = error.response.data.message
        }
        showToast("error", errorMessage)
      })
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleSubmit(login)}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Bem-vindo de volta</h1>
                <p className="text-balance text-muted-foreground">
                  Faça login na sua{" "}
                  {userType === "candidate" ? "conta de candidato" : "empresa"}{" "}
                  do desafio JobConvo.
                </p>
              </div>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@exemplo.com"
                  {...register("email")}
                />
                {errors.email && (
                  <FieldDescription className="text-red-500">
                    {errors.email.message}
                  </FieldDescription>
                )}
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Senha</FieldLabel>
                </div>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                />
                {errors.password && (
                  <FieldDescription className="text-red-500">
                    {errors.password.message}
                  </FieldDescription>
                )}
              </Field>
              <Field>
                <Button type="submit" loading={loading}>
                  Entrar
                </Button>
              </Field>
              <FieldDescription className="text-center">
                Não tem uma conta?{" "}
                <Link to={`/signup?userType=${userType}`}>Cadastrar</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="relative hidden bg-muted md:block">
            <img
              src={
                userType === "candidate"
                  ? "/images/candidatos.jpg"
                  : "/images/empresas.jpg"
              }
              alt="Image"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
