type EducationBadgeProps = {
  education: string
}

export function EducationBadge({ education }: EducationBadgeProps) {
  const styles: Record<string, string> = {
    "Ensino Fundamental": "bg-blue-100 text-blue-800",
    "Ensino Médio": "bg-green-100 text-green-800",
    Tecnólogo: "bg-purple-100 text-purple-800",
    "Ensino Superior": "bg-yellow-100 text-yellow-800",
    "Pós / MBA / Mestrado": "bg-red-100 text-red-800",
    Doutorado: "bg-pink-100 text-pink-800",
  }

  return (
    <div
      className={`rounded-md px-2 py-1 text-sm font-medium ${
        styles[education] ?? "bg-gray-100 text-gray-800"
      }`}
    >
      {education}
    </div>
  )
}
