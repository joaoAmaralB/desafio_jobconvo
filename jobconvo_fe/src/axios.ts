import Cookies from "js-cookie"
import axios from "axios"
import type {
  Application,
  CandidateApplication,
  PaginatedResponse,
  ReportsResponse,
} from "@/types/hiring"

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

client.interceptors.request.use((config) => {
  const csrfToken = Cookies.get("csrftoken")

  if (csrfToken) {
    config.headers["X-CSRFToken"] = csrfToken
  }

  return config
})

export type ProfileExperience = {
  company_name: string
  position: string
  description: string
  start_date: string
  end_date?: string | null
  current?: boolean
}

export type ProfileData = {
  email: string
  user_type: "candidate" | "company"
  company_name?: string
  last_education?: string
  salary_expectation?: string
  experiences?: ProfileExperience[]
}

export const api = {
  register: (data: {
    email: string
    password: string
    user_type: string
    company_name?: string
    last_education?: string
    salary_expectation?: number
    experiences?: {
      company_name: string
      position: string
      description: string
      start_date: string
      end_date?: string
      current?: boolean
    }[]
  }) => client.post("/auth/register/", data),
  login: (data: { email: string; password: string; user_type: string }) =>
    client.post("/auth/login/", data),
  logout: () => client.delete("/auth/login/"),
  me: () =>
    client.get<{ email: string; user_type: "candidate" | "company" | null }>(
      "/auth/me/"
    ),
  getProfile: () => client.get<ProfileData>("/auth/profile/"),
  updateProfile: (data: {
    company_name?: string
    last_education?: string
    salary_expectation?: number
    experiences?: ProfileExperience[]
  }) => client.put("/auth/profile/", data),
  getJobPostings: (params: { page?: number; page_size?: number }) =>
    client.get("/hiring/postings/", { params }),
  createJobPosting: (data: {
    title: string
    requisites: string
    required_education: string
    salary_range: string
  }) => client.post("/hiring/postings/", data),
  cancelJobPosting: (id: number) => client.delete(`/hiring/postings/${id}/`),
  updateJobPosting: (
    id: number,
    data: {
      dirty_fields: Partial<{
        title: string
        requisites: string
        required_education: string
        salary_range: string
        status: string
      }>
    }
  ) => client.put(`/hiring/postings/${id}/`, data),
  getJobPostingInfo: (id: number) => client.get(`/hiring/postings/${id}/`),
  getApplicationsByPosting: (
    postingId: number,
    params: { page?: number; page_size?: number }
  ) =>
    client.get<PaginatedResponse<Application>>(
      `/hiring/postings/${postingId}/applications/`,
      { params }
    ),
  getCandidateExperiences: (candidateId: number) =>
    client.get("/auth/experiences/", { params: { candidate_id: candidateId } }),
  applyToJobPosting: (postingId: number) =>
    client.post("/hiring/applications/", { job_posting_id: postingId }),
  getApplicationsByCandidate: (params: { page?: number; page_size?: number }) =>
    client.get<PaginatedResponse<CandidateApplication>>(
      "/hiring/applications/",
      { params }
    ),
  deleteApplication: (applicationId: number) =>
    client.delete(`/hiring/applications/${applicationId}/`),
  getReports: (months: string[] = []) =>
    client.get<ReportsResponse>("/hiring/reports/", { params: { months } }),
}
