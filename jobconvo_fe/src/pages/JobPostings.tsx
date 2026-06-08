import { api } from "@/axios"
import { CancelJobPosting } from "@/components/Dialogs/CancelJobPosting"
import { NewJobPosting } from "@/components/Dialogs/NewJobPosting"
import { UpdateJobPosting } from "@/components/Dialogs/UpdateJobPosting"
import { EducationBadge } from "@/components/Badges/EducationBadge"
import { JobPostingStatusBadge } from "@/components/Badges/JobPostingStatusBadge"
import { PaginationControls } from "@/components/PaginationControls"
import { SalaryExpectationBadge } from "@/components/Badges/SalaryExpectationBadge"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/contexts/AuthContext"
import { showToast } from "@/lib/utils"
import type { JobPosting } from "@/types/hiring"
import { XIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router"

export default function JobPostings() {
  const { isCompany, isCandidate } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [postings, setPostings] = useState<JobPosting[]>([])
  const [selectedPosting, setSelectedPosting] = useState<JobPosting | null>(
    null
  )
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 25,
    total_items: 0,
  })

  const applyToJobPosting = (postingId: number) => {
    setApplying(true)
    api
      .applyToJobPosting(postingId)
      .then(() => {
        showToast("success", "Candidatura realizada com sucesso")
        setDrawerOpen(false)
        setSelectedPosting(null)
        getJobPostings()
      })
      .catch(() => {
        showToast("error", "Erro ao se candidatar para a vaga")
      })
      .finally(() => {
        setApplying(false)
      })
  }

  const getJobPostings = () => {
    setLoading(true)
    api
      .getJobPostings({
        page: pagination.page,
        page_size: pagination.page_size,
      })
      .then((response) => {
        setPostings(response.data.results)
        setPagination(response.data.pagination)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
        showToast("error", "Erro ao carregar vagas")
      })
  }

  useEffect(() => {
    let isMounted = true

    api
      .getJobPostings({
        page: pagination.page,
        page_size: pagination.page_size,
      })
      .then((response) => {
        if (isMounted) {
          setPostings(response.data.results)
          setPagination(response.data.pagination)
          setLoading(false)
        }
      })
      .catch(() => {
        if (isMounted) {
          setLoading(false)
          showToast("error", "Erro ao carregar vagas")
        }
      })

    return () => {
      isMounted = false
    }
  }, [pagination.page, pagination.page_size])

  if (loading) {
    return <div>Carregando...</div>
  }

  if (isCandidate) {
    return (
      <div className="h-full w-full p-4">
        <h1 className="text-xl font-semibold">Vagas</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Total de vagas: {pagination.total_items}
        </p>
        <Separator className="my-4" />
        {postings.length === 0 ? (
          <div className="text-center text-muted-foreground">
            Nenhuma vaga encontrada
          </div>
        ) : (
          <div className="space-y-4">
            {postings.map((posting) => (
              <div
                key={posting.id}
                className="cursor-pointer rounded border p-4 hover:bg-muted"
                onClick={() => {
                  setSelectedPosting(posting)
                  setDrawerOpen(true)
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="mb-1 flex items-center gap-2">
                    <h2 className="text-xl font-semibold">{posting.title}</h2>
                    <JobPostingStatusBadge status={posting.status} />
                  </div>

                  {posting.has_applied === true && (
                    <p className="text-sm text-primary">Candidatura enviada</p>
                  )}
                </div>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <p>Educação: </p>
                    <EducationBadge education={posting.required_education} />
                  </div>
                  <div className="flex items-center gap-2">
                    <p>Salário: </p>
                    <SalaryExpectationBadge
                      salaryRange={posting.salary_range}
                    />
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-sm">
                  {posting.requisites}
                </p>
              </div>
            ))}
          </div>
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
        <Drawer
          direction="right"
          open={drawerOpen}
          onOpenChange={(open) => {
            setDrawerOpen(open)

            if (!open) {
              setSelectedPosting(null)
            }
          }}
        >
          <DrawerContent className="data-[vaul-drawer-direction=right]:w-full! data-[vaul-drawer-direction=right]:max-w-none! data-[vaul-drawer-direction=right]:lg:w-1/3!">
            {selectedPosting && (
              <>
                <DrawerHeader className="pr-12">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <DrawerTitle className="text-xl">
                        {selectedPosting.title}
                      </DrawerTitle>
                      <DrawerDescription className="mt-2">
                        {selectedPosting.company__first_name}
                      </DrawerDescription>
                    </div>
                    <JobPostingStatusBadge status={selectedPosting.status} />
                  </div>
                  <DrawerClose asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="absolute top-3 right-3"
                    >
                      <XIcon />
                      <span className="sr-only">Fechar</span>
                    </Button>
                  </DrawerClose>
                </DrawerHeader>

                <div className="flex-1 overflow-y-auto px-4 pb-4">
                  <div className="flex flex-wrap gap-2">
                    <EducationBadge
                      education={selectedPosting.required_education}
                    />
                    <SalaryExpectationBadge
                      salaryRange={selectedPosting.salary_range}
                    />
                  </div>

                  <div className="mt-6">
                    <h2 className="text-base font-semibold">Requisitos</h2>
                    <p className="mt-2 text-sm whitespace-pre-line text-foreground">
                      {selectedPosting.requisites}
                    </p>
                  </div>
                </div>

                <DrawerFooter className="border-t">
                  <Button
                    type="button"
                    loading={applying}
                    disabled={
                      applying ||
                      selectedPosting.has_applied === true ||
                      selectedPosting.status !== "Aberta"
                    }
                    onClick={() => applyToJobPosting(selectedPosting.id)}
                  >
                    {selectedPosting.has_applied === true
                      ? "Candidatura enviada"
                      : "Candidatar-se"}
                  </Button>
                </DrawerFooter>
              </>
            )}
          </DrawerContent>
        </Drawer>
      </div>
    )
  }

  if (isCompany) {
    return (
      <div className="h-full w-full p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Minhas Vagas</h1>
          <NewJobPosting getJobPostings={getJobPostings} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Total de vagas: {pagination.total_items}
        </p>
        <Separator className="my-4" />
        {postings.length === 0 ? (
          <div className="text-center text-muted-foreground">
            Nenhuma vaga encontrada
          </div>
        ) : (
          <div className="space-y-4">
            {postings.map((posting) => (
              <div
                key={posting.id}
                className="cursor-pointer rounded border p-4 hover:bg-muted"
                onClick={() => navigate(`/postings/${posting.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="mb-1 flex items-center gap-2">
                    <h2 className="text-xl font-semibold">{posting.title}</h2>
                    <JobPostingStatusBadge status={posting.status} />
                  </div>
                  {posting.status === "Aberta" && (
                    <div
                      className="flex gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <CancelJobPosting
                        getJobPostings={getJobPostings}
                        postingId={posting.id}
                      />
                      <UpdateJobPosting
                        getJobPostings={getJobPostings}
                        jobPosting={posting}
                      />
                    </div>
                  )}
                </div>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <p>Educação: </p>
                    <EducationBadge education={posting.required_education} />
                  </div>
                  <div className="flex items-center gap-2">
                    <p>Salário: </p>
                    <SalaryExpectationBadge
                      salaryRange={posting.salary_range}
                    />
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-sm">
                  {posting.requisites}
                </p>
              </div>
            ))}
          </div>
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
}
