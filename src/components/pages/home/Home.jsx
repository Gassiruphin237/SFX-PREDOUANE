import React from "react"
import { Users, FileText, CheckCircle, AlertCircle } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Cell } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"

const barChartConfig = {
  dossiers: {
    label: "Dossiers",
    color: "hsl(var(--chart-1))",
  },
}

const pieChartConfig = {
  stats: {
    label: "Statistiques",
  },
  en_cours: {
    label: "En cours",
    color: "hsl(var(--chart-1))",
  },
  termines: {
    label: "Terminés",
    color: "hsl(var(--chart-2))",
  },
  alertes: {
    label: "Alertes",
    color: "hsl(var(--chart-3))",
  },
}

function Home() {
  // Données des cartes
  const statsCards = [
    { title: "Utilisateurs", value: "2", icon: <Users className="h-5 w-5" />, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Dossiers", value: "452", icon: <FileText className="h-5 w-5" />, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Terminés", value: "380", icon: <CheckCircle className="h-5 w-5" />, color: "text-green-600", bg: "bg-green-50" },
    { title: "Alertes", value: "12", icon: <AlertCircle className="h-5 w-5" />, color: "text-red-600", bg: "bg-red-50" },
  ]

  // Données Graphique Barres
  const barData = [
    { month: "Janvier", dossiers: 186 },
    { month: "Février", dossiers: 305 },
    { month: "Mars", dossiers: 237 },
  ]

  const pieData = [
    { status: "en_cours", value: 275, fill: "var(--color-en_cours)" },
    { status: "termines", value: 200, fill: "var(--color-termines)" },
    { status: "alertes", value: 187, fill: "var(--color-alertes)" },
  ]

  return (
    <div className="p-6 space-y-6 bg-gray-50/50 min-h-screen">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Vue d'ensemble</h1>
        <p className="text-muted-foreground">Statistiques clés de votre activité.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-md ${stat.bg} ${stat.color}`}>{stat.icon}</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Activité Mensuelle</CardTitle>
            <CardDescription>Nombre de dossiers créés par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={barChartConfig} className="min-h-[200px] w-full">
              <BarChart accessibilityLayer data={barData}>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="dossiers" fill="var(--color-dossiers)" radius={8} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Répartition</CardTitle>
            <CardDescription>État des dossiers actuels</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={pieChartConfig} className="mx-auto aspect-square max-h-[250px]">
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="status"
                  innerRadius={60}
                  strokeWidth={5}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} cornerRadius={5} />
                  ))}
                </Pie>
                <ChartLegend content={<ChartLegendContent />} className="-translate-y-2 flex-wrap" />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Home