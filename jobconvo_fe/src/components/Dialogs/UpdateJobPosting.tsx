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
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import { Input } from "../ui/input"
import { Field, FieldDescription, FieldLabel } from "../ui/field"
import { Textarea } from "../ui/textarea"
import { EducationSelectField, SalaryRangeSelectField } from "../select-fields"
import { api } from "@/axios"
import { showToast } from "@/lib/utils"
import { Checkbox } from "../ui/checkbox"

export function UpdateJobPosting({
  getJobPostings,
  jobPosting,
}: {
  getJobPostings: () => void
  jobPosting: {
    id: number
    title: string
    requisites: string
    required_education: string
    salary_range: string
    status: string
  }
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
    status: z.string().optional(),
  })

  type JobPostingFormData = z.infer<typeof jobPostingSchema>

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, dirtyFields },
  } = useForm<JobPostingFormData>({
    resolver: zodResolver(jobPostingSchema),
    defaultValues: {
      title: jobPosting.title,
      requisites: jobPosting.requisites,
      required_education: jobPosting.required_education,
      salary_range: jobPosting.salary_range,
      status: jobPosting.status,
    },
  })

  const updateJobPosting = (data: JobPostingFormData) => {
    const dirtyData: Partial<JobPostingFormData> = {}

    for (const field of Object.keys(dirtyFields)) {
      const key = field as keyof JobPostingFormData
      dirtyData[key] = data[key]
    }

    api
      .updateJobPosting(jobPosting.id, {
        dirty_fields: dirtyData,
      })
      .then(() => {
        showToast("success", "Vaga atualizada com sucesso!")
        getJobPostings()
      })
      .catch(() => {
        showToast("error", "Erro ao atualizar vaga.")
      })
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Atualizar Vaga</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Atualizar Vaga</DialogTitle>
          <DialogDescription>
            Preencha os detalhes da vaga para atualizar as informações.
            Certifique-se de fornecer informações claras e precisas para atrair
            os melhores candidatos.
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
          <form
            id="new-job-posting-form"
            className="space-y-4 py-4"
            onSubmit={handleSubmit((data) => updateJobPosting(data))}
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
            <div className="flex items-center gap-2">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Checkbox
                    id="status"
                    type="button"
                    checked={field.value === "Concluída"}
                    onCheckedChange={(checked) =>
                      field.onChange(checked ? "Concluída" : jobPosting.status)
                    }
                  />
                )}
              />
              <p>Concluir Processo Seletivo</p>
            </div>
          </form>
        </div>
        <DialogFooter>
          <DialogClose>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button
            type="submit"
            form="new-job-posting-form"
            disabled={Object.keys(dirtyFields).length === 0}
          >
            Atualizar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
