export type Application = {
  id: number
  application_date: string
  candidate_email: string
  num_experiences: number
  last_education: string
  salary_expectation: string
  education_fit?: boolean
  salary_fit?: boolean
  candidate_id: number
}

export type CandidateApplication = {
  id: number
  application_date: string
  job_posting__title: string
  job_posting__company__first_name: string
}

export type PaginationInfo = {
  page: number
  page_size: number
  total_items: number
}

export type PaginatedResponse<T> = {
  results: T[]
  pagination: PaginationInfo
}

export type ReportChartData = {
  month: string
  total_applications?: number
  open_applications?: number
  concluded_applications?: number
  canceled_applications?: number
  open_postings?: number
  concluded_postings?: number
  canceled_postings?: number
}

export type ReportsResponse = {
  months: string[]
  charts_data: ReportChartData[]
}

export type JobPosting = {
  id: number
  title: string
  requisites: string
  required_education: string
  salary_range: string
  company__first_name: string
  status: string
  has_applied?: boolean
}

export type JobPostingWithApplications = {
  posting: JobPosting
  applications: Application[]
}

export type Experience = {
  id: number
  company_name: string
  position: string
  description: string
  start_date: string
  end_date?: string | null
}
