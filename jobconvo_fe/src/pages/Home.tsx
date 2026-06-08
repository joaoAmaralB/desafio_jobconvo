import { api } from "@/axios"
import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
} from "@/components/ui/combobox"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/contexts/AuthContext"
import { showToast } from "@/lib/utils"
import type { ReportChartData } from "@/types/hiring"
import { XIcon } from "lucide-react"
import { useEffect, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"

const applicationsConfig = {
  canceled_applications: {
    label: "Candidaturas Canceladas",
    color: "var(--chart-3)",
  },
  concluded_applications: {
    label: "Candidaturas Concluídas",
    color: "var(--chart-1)",
  },
  open_applications: {
    label: "Candidaturas Abertas",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

const postingsConfig = {
  canceled_postings: {
    label: "Vagas Canceladas",
    color: "var(--chart-3)",
  },
  concluded_postings: {
    label: "Vagas Concluídas",
    color: "var(--chart-1)",
  },
  open_postings: {
    label: "Vagas Abertas",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

const totalConfig = {
  total_applications: {
    label: "Total de Candidaturas",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig

export default function Home() {
  const { isCandidate } = useAuth()

  const chartConfig = isCandidate ? applicationsConfig : postingsConfig

  const [loading, setLoading] = useState(true)
  const [months, setMonths] = useState<string[]>([])
  const [selectedMonths, setSelectedMonths] = useState<string[]>([])
  const [chartsData, setChartsData] = useState<ReportChartData[]>([])

  const getReports = (monthsFilter: string[] = []) => {
    setLoading(true)
    api
      .getReports(monthsFilter)
      .then((response) => {
        const data = response.data
        if (monthsFilter.length === 0) {
          setMonths(data.months)
          setSelectedMonths(data.months)
        }
        setChartsData(data.charts_data)
        setLoading(false)
      })
      .catch(() => {
        showToast("error", "Erro ao carregar os dados")
        setLoading(false)
      })
  }

  useEffect(() => {
    getReports()
  }, [])

  if (loading) {
    return <Skeleton className="h-48 w-full" />
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] w-full flex-col items-center p-4">
      <div className="flex w-full max-w-6xl items-center justify-center gap-4">
        <Combobox
          items={months}
          multiple
          value={selectedMonths}
          onValueChange={setSelectedMonths}
        >
          <ComboboxChips>
            <ComboboxValue>
              {selectedMonths.map((item) => (
                <ComboboxChip key={item}>{item}</ComboboxChip>
              ))}
            </ComboboxValue>
            <ComboboxChipsInput placeholder="Selecione os meses" />
          </ComboboxChips>
          <ComboboxContent>
            <ComboboxEmpty>Nenhum mês encontrado</ComboboxEmpty>
            <div className="p-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-start text-muted-foreground"
                disabled={selectedMonths.length === 0}
                onClick={() => setSelectedMonths([])}
              >
                <XIcon />
                Limpar todos
              </Button>
            </div>
            <ComboboxSeparator />
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Button type="button" onClick={() => getReports(selectedMonths)}>
          Filtrar
        </Button>
      </div>
      <Separator className="my-6 w-full max-w-6xl" />
      <div className="flex w-full max-w-6xl flex-1 flex-col justify-center gap-8">
        <h1>Relatório de Vagas</h1>
        <div className="w-full">
          <ChartContainer config={chartConfig} className="mx-auto h-90 w-full">
            <BarChart
              accessibilityLayer
              data={chartsData}
              margin={{ left: 12 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              {isCandidate ? (
                <>
                  <Bar
                    dataKey="canceled_applications"
                    fill="var(--color-canceled_applications)"
                    radius={4}
                  />
                  <Bar
                    dataKey="concluded_applications"
                    fill="var(--color-concluded_applications)"
                    radius={4}
                  />
                  <Bar
                    dataKey="open_applications"
                    fill="var(--color-open_applications)"
                    radius={4}
                  />
                </>
              ) : (
                <>
                  <Bar
                    dataKey="canceled_postings"
                    fill="var(--color-canceled_postings)"
                    radius={4}
                  />
                  <Bar
                    dataKey="concluded_postings"
                    fill="var(--color-concluded_postings)"
                    radius={4}
                  />
                  <Bar
                    dataKey="open_postings"
                    fill="var(--color-open_postings)"
                    radius={4}
                  />
                </>
              )}
            </BarChart>
          </ChartContainer>
        </div>
        <Separator />
        <h1>Relatório de Aplicações</h1>
        <div className="w-full">
          <ChartContainer config={totalConfig} className="mx-auto h-80 w-full">
            <LineChart
              accessibilityLayer
              data={chartsData}
              margin={{ left: 12 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Line
                type="monotone"
                dataKey="total_applications"
                stroke="var(--color-total_applications)"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ChartContainer>
        </div>
      </div>
    </div>
  )
}
