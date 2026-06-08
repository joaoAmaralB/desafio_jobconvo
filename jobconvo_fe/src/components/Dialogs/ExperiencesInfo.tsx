import { useState } from "react"
import { api } from "@/axios"
import type { Experience } from "@/types/hiring"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatDate } from "@/lib/utils"

export default function ExperiencesInfo({
  email,
  candidate_id,
}: {
  email: string
  candidate_id: number
}) {
  const [open, setOpen] = useState(false)
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)

  function getExperiences() {
    if (loaded || loading) return

    setLoading(true)

    api
      .getCandidateExperiences(candidate_id)
      .then((response) => {
        setExperiences(response.data.experiences)
        setLoaded(true)
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)

        if (isOpen) {
          getExperiences()
        }
      }}
    >
      <DialogTrigger className="text-primary underline">Detalhes</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Experiências</DialogTitle>
          <DialogDescription>
            Essas são as experiências profissionais de {email}.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <p>Carregando experiências...</p>
        ) : experiences.length === 0 ? (
          <p>Nenhuma experiência encontrada.</p>
        ) : (
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id} className="border p-4">
                <h3 className="font-bold">{exp.company_name}</h3>
                <p className="text-muted-foreground">{exp.position}</p>
                <p>{exp.description}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(exp.start_date)} -{" "}
                  {exp.end_date ? formatDate(exp.end_date) : "Atual"}
                </p>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
