import { api } from "@/axios"
import { PaginationControls } from "@/components/PaginationControls"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAuth } from "@/contexts/AuthContext"
import { formatDate, showToast } from "@/lib/utils"
import type { CandidateApplication, PaginationInfo } from "@/types/hiring"
import { useCallback, useEffect, useState } from "react"

const pageSize = 25

export default function Applications() {
  const { isCandidate } = useAuth()
  const [loading, setLoading] = useState(isCandidate)
  const [deletingApplicationId, setDeletingApplicationId] = useState<
    number | null
  >(null)
  const [applications, setApplications] = useState<CandidateApplication[]>([])
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    page_size: pageSize,
    total_items: 0,
  })
  const { page, page_size } = pagination

  const getApplications = useCallback(() => {
    if (!isCandidate) {
      return
    }

    api
      .getApplicationsByCandidate({
        page,
        page_size,
      })
      .then((response) => {
        const totalPages = Math.max(
          1,
          Math.ceil(
            response.data.pagination.total_items /
              response.data.pagination.page_size
          )
        )

        if (page > totalPages) {
          setPagination((currentPagination) => ({
            ...currentPagination,
            page: totalPages,
          }))
          return
        }

        setApplications(response.data.results)
        setPagination(response.data.pagination)
      })
      .catch(() => {
        showToast("error", "Erro ao carregar candidaturas")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [isCandidate, page, page_size])

  const deleteApplication = (applicationId: number) => {
    setDeletingApplicationId(applicationId)
    api
      .deleteApplication(applicationId)
      .then(() => {
        showToast("success", "Candidatura removida com sucesso")
        getApplications()
      })
      .catch(() => {
        showToast("error", "Erro ao desistir da candidatura")
      })
      .finally(() => {
        setDeletingApplicationId(null)
      })
  }

  useEffect(() => {
    getApplications()
  }, [getApplications])

  if (loading) {
    return <div>Carregando...</div>
  }

  if (!isCandidate) {
    return (
      <div className="h-full w-full p-4">
        <h1 className="text-xl font-semibold">Minhas Candidaturas</h1>
        <Separator className="my-4" />
        <p className="text-muted-foreground">
          Esta página está disponível apenas para candidatos.
        </p>
      </div>
    )
  }

  return (
    <div className="h-full w-full p-4">
      <h1 className="text-xl font-semibold">Minhas Candidaturas</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Total de candidaturas: {pagination.total_items}
      </p>
      <Separator className="my-4" />

      {applications.length === 0 ? (
        <div className="text-center text-muted-foreground">
          Nenhuma candidatura encontrada
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vaga</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead className="text-center">Data</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((application) => (
              <TableRow key={application.id}>
                <TableCell className="font-medium">
                  {application.job_posting__title}
                </TableCell>
                <TableCell>
                  {application.job_posting__company__first_name}
                </TableCell>
                <TableCell className="text-center">
                  {formatDate(application.application_date)}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    variant="destructive"
                    loading={deletingApplicationId === application.id}
                    disabled={deletingApplicationId !== null}
                    onClick={() => deleteApplication(application.id)}
                  >
                    Desistir
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <PaginationControls
        pagination={pagination}
        onPageChange={(page) =>
          setPagination((currentPagination) => ({
            ...currentPagination,
            page,
          }))
        }
      />
    </div>
  )
}
