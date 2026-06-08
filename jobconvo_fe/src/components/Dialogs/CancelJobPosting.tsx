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
import { api } from "@/axios"
import { showToast } from "@/lib/utils"

export function CancelJobPosting({
  getJobPostings,
  postingId,
}: {
  getJobPostings: () => void
  postingId: number
}) {
  const cancelJobPosting = () => {
    api
      .cancelJobPosting(postingId)
      .then(() => {
        showToast("success", "Vaga cancelada com sucesso!")
        getJobPostings()
      })
      .catch(() => {
        showToast("error", "Erro ao cancelar vaga.")
      })
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">Cancelar Vaga</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancelar Vaga</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja cancelar esta vaga? Esta ação não pode ser
            desfeita.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button type="submit" onClick={cancelJobPosting}>
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
