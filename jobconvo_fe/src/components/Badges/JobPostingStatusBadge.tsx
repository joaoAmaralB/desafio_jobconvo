import { Badge } from "@/components/ui/badge"

type JobPostingStatusBadgeProps = {
  status: string
}

export function JobPostingStatusBadge({ status }: JobPostingStatusBadgeProps) {
  const styles: Record<string, string> = {
    Aberta: "bg-green-100 text-green-800 hover:bg-green-100",
    Concluída: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    Cancelada: "bg-red-100 text-red-800 hover:bg-red-100",
  }

  return (
    <Badge
      className={
        styles[status] ?? "bg-gray-100 text-gray-800 hover:bg-gray-100"
      }
    >
      {status}
    </Badge>
  )
}
