type SalaryExpectationBadgeProps = {
  salaryRange: string
}

export function SalaryExpectationBadge({
  salaryRange,
}: SalaryExpectationBadgeProps) {
  const styles: Record<string, string> = {
    "Até R$ 1.000,00": "bg-red-100 text-red-800",
    "De R$ 1.000,00 a R$ 2.000,00": "bg-orange-100 text-orange-800",
    "De R$ 2.000,00 a R$ 3.000,00": "bg-yellow-100 text-yellow-800",
    "Acima de R$ 3.000,00": "bg-green-100 text-green-800",
  }

  return (
    <div
      className={`inline-flex items-center rounded-md px-2 py-1 text-sm font-medium ${
        styles[salaryRange] ?? "bg-gray-100 text-gray-800"
      }`}
    >
      {salaryRange}
    </div>
  )
}
