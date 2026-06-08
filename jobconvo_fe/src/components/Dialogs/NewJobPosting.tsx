import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { zodResolver } from "@hookform/resolvers/zod/dist/zod.js"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Input } from "../ui/input"
import { Field, FieldDescription, FieldLabel } from "../ui/field"
import { Textarea } from "../ui/textarea"
import { EducationSelectField, SalaryRangeSelectField } from "../select-fields"
import { api } from "@/axios"
import { showToast } from "@/lib/utils"

export function NewJobPosting({
  getJobPostings,
}: {
  getJobPostings: () => void
}) {
  const jobPostingSchema = z.object({
    title: z.string().min(1, "O título é obrigatório"),
    requisites: z
      .string()
      .min(30, "Os requisitos devem ter pelo menos 30 caracteres"),
    required_education: z
      .string()
      .min(1, "A educação necessária é obrigatória"),
    salary_range: z.string().min(1, "A faixa salarial é obrigatória"),
  })

  type JobPostingFormData = z.infer<typeof jobPostingSchema>

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JobPostingFormData>({
    resolver: zodResolver(jobPostingSchema),
  })

  const createJobPosting = (data: JobPostingFormData) => {
    api
      .createJobPosting(data)
      .then(() => {
        showToast("success", "Vaga criada com sucesso!")
        getJobPostings()
      })
      .catch(() => {
        showToast("error", "Erro ao criar vaga.")
      })
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Nova Vaga</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar Nova Vaga</DialogTitle>
          <DialogDescription>
            Preencha os detalhes da vaga para criar uma nova oportunidade de
            emprego. Certifique-se de fornecer informações claras e precisas
            para atrair os melhores candidatos.
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
          <form
            id="new-job-posting-form"
            className="space-y-4 py-4"
            onSubmit={handleSubmit((data) => createJobPosting(data))}
          >
            <Field>
              <FieldLabel htmlFor="title">Título da Vaga</FieldLabel>
              <Input
                id="title"
                placeholder="Título da vaga"
                required
                {...register("title")}
              />
              {errors.title && (
                <FieldDescription className="text-red-500">
                  {errors.title.message}
                </FieldDescription>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="requisites">Requisitos</FieldLabel>
              <Textarea
                id="requisites"
                placeholder="Requisitos da vaga"
                required
                {...register("requisites")}
              />
              {errors.requisites && (
                <FieldDescription className="text-red-500">
                  {errors.requisites.message}
                </FieldDescription>
              )}
            </Field>
            <EducationSelectField
              id="required_education"
              required
              error={errors.required_education?.message}
              {...register("required_education")}
            />
            <SalaryRangeSelectField
              id="salary_range"
              required
              error={errors.salary_range?.message}
              {...register("salary_range")}
            />
          </form>
        </div>
        <DialogFooter>
          <DialogClose>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button type="submit" form="new-job-posting-form">
            Criar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
