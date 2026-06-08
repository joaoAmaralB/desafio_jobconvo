import { api } from "@/axios"
import { CancelJobPosting } from "@/components/Dialogs/CancelJobPosting"
import ExperiencesInfo from "@/components/Dialogs/ExperiencesInfo"
import { UpdateJobPosting } from "@/components/Dialogs/UpdateJobPosting"
import { EducationBadge } from "@/components/Badges/EducationBadge"
import { PaginationControls } from "@/components/PaginationControls"
import { SalaryExpectationBadge } from "@/components/Badges/SalaryExpectationBadge"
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
import { formatCurrency, formatDate } from "@/lib/utils"
import type { Application, JobPosting } from "@/types/hiring"
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router"

export default function JobPosting() {
  const { id } = useParams<{ id: string }>()

  const { isCompany } = useAuth()
  const navigate = useNavigate()

  const [posting, setPosting] = useState<JobPosting | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [applicationsPagination, setApplicationsPagination] = useState({
    page: 1,
    page_size: 25,
    total_items: 0,
  })

  const postingId = Number(id)

  useEffect(() => {
    api.getJobPostingInfo(postingId).then((response) => {
      setPosting(response.data.posting)
    })
  }, [postingId])

  useEffect(() => {
    api
      .getApplicationsByPosting(postingId, {
        page: applicationsPagination.page,
        page_size: applicationsPagination.page_size,
      })
      .then((response) => {
        setApplications(response.data.results)
        setApplicationsPagination(response.data.pagination)
      })
  }, [postingId, applicationsPagination.page, applicationsPagination.page_size])

  if (isCompany && posting) {
    return (
      <div className="mx-auto w-full p-4">
        <div>
          <div className="flex w-full items-center justify-between">
            <h1 className="text-2xl font-bold">{posting.title}</h1>
            <div className="flex gap-4">
              <p>
                <SalaryExpectationBadge salaryRange={posting.salary_range} />
              </p>
              <p>
                <EducationBadge education={posting.required_education} />
              </p>
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-xl font-semibold whitespace-pre-line">
              Requisitos
            </h2>
            <p>{posting.requisites}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-end gap-4">
          <CancelJobPosting
            getJobPostings={() => navigate("/postings")}
            postingId={posting.id}
          />
          <UpdateJobPosting
            getJobPostings={() => navigate("/postings")}
            jobPosting={posting}
          />
        </div>
        <Separator className="mt-8" />
        <div className="mt-4">
          <h2 className="text-2xl font-semibold">Candidaturas</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Total de candidaturas: {applicationsPagination.total_items}
          </p>
          {applications.length === 0 ? (
            <p>Nenhuma candidatura ainda.</p>
          ) : (
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">
                    Data de Candidatura
                  </TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-center">Última Educação</TableHead>
                  <TableHead className="text-center">
                    Expectativa Salarial
                  </TableHead>
                  <TableHead className="text-center">Experiências</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell className="text-center">
                      {formatDate(application.application_date)}
                    </TableCell>
                    <TableCell>{application.candidate_email}</TableCell>
                    <TableCell className="text-center">
                      {
                        <EducationBadge
                          education={application.last_education}
                        />
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      {formatCurrency(application.salary_expectation)}
                    </TableCell>
                    <TableCell className="text-center">
                      {application.num_experiences > 0 ? (
                        <ExperiencesInfo
                          email={application.candidate_email}
                          candidate_id={application.candidate_id}
                        />
                      ) : (
                        "Sem experiências"
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <PaginationControls
            pagination={applicationsPagination}
            onPageChange={(page) =>
              setApplicationsPagination((pagination) => ({
                ...pagination,
                page,
              }))
            }
          />
        </div>
      </div>
    )
  }
}
