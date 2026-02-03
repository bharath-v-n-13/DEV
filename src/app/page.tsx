'use client'
'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Sparkles, Upload, Download, TrendingUp, Users, CheckCircle2, Target, Search } from 'lucide-react'
import { UserMenu } from '@/components/user-menu'
import { LeadDetailsSheet } from '@/components/lead-details-sheet'

interface Lead {
  id: number
  company_name: string
  website: string
  description: string
  signals: string[]
  contact_email: string | null
  score: number
  raw_data?: any
}

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({ total: 0, qualified: 0, avgScore: 0 })
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  const loadLeads = async () => {
    try {
      const res = await fetch('/api/leads')
      const data = await res.json()
      if (Array.isArray(data)) {
        setLeads(data)
        updateStats(data)
      }
    } catch (e) { console.error(e) }
  }

  const updateStats = (data: Lead[]) => {
    const qualified = data.filter(l => l.score >= 80).length
    const avg = data.length ? Math.round(data.reduce((acc, curr) => acc + curr.score, 0) / data.length) : 0
    setStats({ total: data.length, qualified, avgScore: avg })
  }

  const enrichLeads = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/enrich', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setLeads(data.top20)
        updateStats(data.top20)
        // alert(`Enriched ${data.count} companies!`) 
      } else {
        alert('Enrichment failed: ' + (data.error || 'Unknown error'))
      }
    } catch (e) { alert("Network error") }
    setLoading(false)
  }

  const exportCsv = () => {
    const headers = [
      'Score', 'Company', 'Website', 'Funnel Stage', 'Deal Value',
      'Decision Maker', 'Outreach Draft', 'Signals', 'Lookalikes', 'Description'
    ]

    const rows = leads.map(l => {
      const rd = l.raw_data || {}
      const dm = rd.decision_maker?.name ? `${rd.decision_maker.name} (${rd.decision_maker.designation || ''})` : ''

      return [
        l.score,
        `"${l.company_name.replace(/"/g, '""')}"`,
        l.website || '',
        rd.funnel_stage || '',
        rd.deal_value || '',
        `"${dm.replace(/"/g, '""')}"`,
        `"${(rd.recommended_outreach || '').replace(/"/g, '""')}"`,
        `"${(l.signals || []).join('; ')}"`,
        `"${(rd.look_alikes || []).join('; ')}"`,
        `"${(l.description || '').replace(/"/g, '""')}"`
      ].join(',')
    })

    const csvContent = [headers.join(','), ...rows].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `enriched-leads-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  useEffect(() => {
    loadLeads()
  }, [])

  return (
    <div className="min-h-screen text-foreground">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="size-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">LeadProfiler<span className="text-primary">.ai</span></span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-white" onClick={() => window.location.href = '/upload'}>
              <Upload className="size-4 mr-2" />
              Upload CSV
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-white" onClick={() => window.location.href = '/search'}>
              <Search className="size-4 mr-2" />
              Search Graph
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-white" onClick={() => window.location.href = '/icp'}>
              <Target className="size-4 mr-2" />
              Define Strategy
            </Button>
            <div className="h-6 w-px bg-white/10"></div>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 space-y-8">

        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">
              Dashboard
            </h1>
            <p className="text-muted-foreground text-lg">
              Manage and enrich your sales pipeline with AI intelligence.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={enrichLeads}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 active:scale-95"
              size="lg"
            >
              {loading ? (
                <>
                  <Sparkles className="size-4 mr-2 animate-spin" />
                  Enriching...
                </>
              ) : (
                <>
                  <Sparkles className="size-4 mr-2" />
                  Enrich Leads with AI
                </>
              )}
            </Button>
            <Button variant="outline" onClick={exportCsv} disabled={!leads.length} className="border-white/10 hover:bg-white/5">
              <Download className="size-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-panel border-0 bg-white/5 bg-gradient-to-br from-white/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Prospects</CardTitle>
              <Users className="h-4 w-4 text-indigo-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">+20% from last week</p>
            </CardContent>
          </Card>
          <Card className="glass-panel border-0 bg-white/5 bg-gradient-to-br from-white/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Qualified Leads (80+)</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{stats.qualified}</div>
              <p className="text-xs text-muted-foreground mt-1">Ready for outreach</p>
            </CardContent>
          </Card>
          <Card className="glass-panel border-0 bg-white/5 bg-gradient-to-br from-white/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-400">{stats.avgScore}%</div>
              <p className="text-xs text-muted-foreground mt-1">Target Quality Index</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Table Card */}
        <Card className="glass-panel border-0 overflow-hidden shadow-2xl shadow-black/40">
          <div className="p-6 border-b border-white/10 bg-white/5">
            <h3 className="text-lg font-semibold">Enriched Opportunities</h3>
            <p className="text-sm text-muted-foreground">Real-time analysis from Gemini 1.5 Flash</p>
          </div>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pl-6">Score</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Company</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Buying Signal</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                        <div className="flex flex-col items-center gap-3">
                          <div className="size-12 rounded-full bg-white/5 flex items-center justify-center">
                            <Upload className="size-6 opacity-50" />
                          </div>
                          <p>No leads found. Upload a CSV to get started.</p>
                          <Button variant="link" onClick={() => window.location.href = '/upload'}>Go to Upload</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    leads.map((lead, i) => (
                      <TableRow
                        key={lead.id}
                        className="border-white/5 hover:bg-white/5 transition-colors group cursor-pointer"
                        onClick={() => { setSelectedLead(lead); setIsSheetOpen(true); }}
                      >
                        <TableCell className="pl-6">
                          <div className={`
                            size-9 rounded-full flex items-center justify-center font-bold text-sm border-2
                            ${lead.score >= 80 ? "border-green-500/50 bg-green-500/20 text-green-400" :
                              lead.score >= 50 ? "border-yellow-500/50 bg-yellow-500/20 text-yellow-400" :
                                "border-red-500/50 bg-red-500/20 text-red-400"}
                        `}>
                            {lead.score}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-white group-hover:text-primary transition-colors">{lead.company_name}</div>
                          <div className="text-xs text-muted-foreground truncate max-w-[120px]">{lead.website || 'No website'}</div>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <p className="text-sm text-muted-foreground truncate">{lead.description || 'No description available.'}</p>
                        </TableCell>
                        <TableCell>
                          {lead.signals && lead.signals[0] ? (
                            <span className="inline-flex items-center rounded-md bg-indigo-500/10 px-2 py-1 text-xs font-medium text-indigo-400 ring-1 ring-inset ring-indigo-500/20">
                              {lead.signals[0]}
                            </span>
                          ) : <span className="text-xs text-gray-500">-</span>}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {lead.contact_email || '-'}
                        </TableCell>
                      </TableRow>
                    )))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <LeadDetailsSheet open={isSheetOpen} onOpenChange={setIsSheetOpen} lead={selectedLead} />
      </main>
    </div>
  )
}
