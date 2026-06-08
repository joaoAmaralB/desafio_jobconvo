import { LoginForm } from "@/components/Forms/login-form"

export default function Login() {
  return (
    <div className="flex w-full items-center justify-center">
      <div className="w-full max-w-sm md:max-w-4xl">
        <LoginForm />
      </div>
    </div>
  )
}
