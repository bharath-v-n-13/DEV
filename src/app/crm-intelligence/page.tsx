
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Upload, Sparkles, TrendingUp, Search, Target, PieChart, Info, Users } from 'lucide-react'
import { UserMenu } from '@/components/user-menu'

export default function CrmIntelligencePage() {
    const [uploading, setUploading] = useState(false)
    const [analyzing, setAnalyzing] = useState(false)
    const [analysisResult, setAnalysisResult] = useState<any>(null)
    const [topCustomers, setTopCustomers] = useState<any[]>([])
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null)

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return
        const file = e.target.files[0]
        const formData = new FormData()
        formData.append('file', file)

        setUploading(true)
        try {
            const res = await fetch('/api/ingest-crm', {
                method: 'POST',
                body: formData
            })
            const data = await res.json()
            if (data.success) {
                let msg = `Successfully processed ${data.processed} rows!\nDebug: Found ${data.debug_info?.total_lines} lines.`
                if (data.errors && data.errors.length > 0) {
                    msg += `\n\nErrors:\n${data.errors.slice(0, 3).join('\n')}` // Show top 3 errors
                }
                alert(msg)
            } else {
                alert('Upload failed: ' + data.error)
            }
        } catch (err) {
            console.error(err)
            alert("Network error")
        }
        setUploading(false)
    }

    const runAnalysis = async () => {
        setAnalyzing(true)
        try {
            const res = await fetch('/api/analyze-crm', { method: 'POST' })
            const data = await res.json()
            if (data.success) {
                setAnalysisResult(data.analysis)
                setTopCustomers(data.top_customers || [])
            } else {
                alert('Analysis failed: ' + (data.message || data.error))
            }
        } catch (err) {
            alert("Analysis error")
        }
        setAnalyzing(false)
    }

    return (
        <div className="min-h-screen text-foreground relative">
            {/* Shared Header - Duplicate for now */}
            <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2" onClick={() => window.location.href = '/'} style={{ cursor: 'pointer' }}>
                        <div className="size-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Sparkles className="size-5 text-white" />
                        </div>
                        <span className="font-bold text-xl tracking-tight">LeadProfiler<span className="text-primary">.ai</span></span>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Navigation Links */}
                        <Button variant="ghost" size="sm" onClick={() => window.location.href = '/'}>Dashboard</Button>
                        <Button variant="secondary" size="sm" className="bg-white/10">CRM Intelligence</Button>
                        <Button variant="ghost" size="sm" onClick={() => window.location.href = '/prospects'}>Prospect Discovery</Button>
                        <div className="h-6 w-px bg-white/10"></div>
                        <UserMenu />
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-8 space-y-8">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">CRM Intelligence</h1>
                    <p className="text-muted-foreground text-lg">Analyze historical sales data to identify your Ideal Customer Profile.</p>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="glass-panel border-0 bg-white/5 border-white/10">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="size-5 text-indigo-400" />
                                1. Ingest Historic Data
                            </CardTitle>
                            <CardDescription>Upload your CRM export (CSV) to build the knowledge base.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col gap-4">
                                <div className="border-2 border-dashed border-white/10 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:border-indigo-500/50 transition-colors">
                                    <input
                                        type="file"
                                        accept=".csv"
                                        className="hidden"
                                        id="csv-upload"
                                        onChange={handleUpload}
                                        disabled={uploading}
                                    />
                                    <label htmlFor="csv-upload" className="cursor-pointer flex flex-col items-center">
                                        <Upload className="size-8 text-muted-foreground mb-4" />
                                        <span className="font-medium text-sm">Click to upload CSV</span>
                                        <span className="text-xs text-muted-foreground mt-1">Columns: CustomerID, Company, Industry, Region, Spend, Products</span>
                                    </label>
                                </div>
                                {uploading && <p className="text-xs text-center text-indigo-400 animate-pulse">Processing CRM data & generating embeddings...</p>}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-panel border-0 bg-white/5 border-white/10">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="size-5 text-purple-400" />
                                2. AI Pattern Recognition
                            </CardTitle>
                            <CardDescription>Use Gemini to detect buying patterns and form an ICP.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col justify-center h-[200px]">
                            <Button
                                size="lg"
                                onClick={runAnalysis}
                                disabled={analyzing}
                                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02] transition-transform"
                            >
                                {analyzing ? "Analyzing Patterns..." : "Run AI Analysis"}
                                <Sparkles className="ml-2 size-4" />
                            </Button>
                            <p className="text-xs text-muted-foreground text-center mt-4">
                                Analyzes top customers, industries, and product affinity.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Results Section */}
                {analysisResult && (
                    <div className="space-y-12 animate-in slide-in-from-bottom-4 fade-in duration-500">

                        {/* 1. Individual Top Customers (Archetypes) */}
                        {topCustomers.length > 0 && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <Users className="text-indigo-400 size-5" />
                                    <h2 className="text-2xl font-bold">Top Customer Profiles</h2>
                                </div>
                                <p className="text-muted-foreground">Click on a customer to view their specific buying pattern & strategy.</p>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {topCustomers.map((c: any) => (
                                        <Card
                                            key={c.id}
                                            className="glass-panel border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer transition-all hover:scale-[1.02] group"
                                            onClick={() => setSelectedCustomer(c)}
                                        >
                                            <CardHeader className="pb-2">
                                                <CardTitle className="text-lg flex justify-between">
                                                    {c.company_name}
                                                    <span className="text-xs font-normal px-2 py-1 rounded bg-green-500/20 text-green-400 border border-green-500/30">
                                                        ${c.total_spend?.toLocaleString()}
                                                    </span>
                                                </CardTitle>
                                                <CardDescription>{c.industry} • {c.region}</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-xs text-muted-foreground line-clamp-2">
                                                    {c.ai_buying_pattern || "Click to see analysis..."}
                                                </div>
                                                <div className="mt-4 text-xs text-indigo-400 flex items-center gap-1 group-hover:underline">
                                                    View Strategy <Target className="size-3" />
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 2. Global Strategy Report */}
                        <div className="space-y-6 pt-8 border-t border-white/10">
                            <div className="flex items-center gap-2">
                                <Sparkles className="text-yellow-400 size-5" />
                                <h2 className="text-2xl font-bold">Global Strategic Insight</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Card className="bg-gradient-to-br from-indigo-950/50 to-purple-950/20 border-indigo-500/30 col-span-2">
                                    <CardHeader>
                                        <CardTitle>Ideal Customer Profile (ICP)</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-lg leading-relaxed text-indigo-100">{analysisResult.icp_summary}</p>
                                        <div className="mt-6 flex flex-wrap gap-2">
                                            {analysisResult.dominant_industries?.map((ind: string) => (
                                                <span key={ind} className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm border border-indigo-500/30">
                                                    {ind}
                                                </span>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white/5 border-white/10">
                                    <CardHeader>
                                        <CardTitle>Buying Patterns</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {analysisResult.buying_patterns?.map((bp: any, i: number) => (
                                            <div key={i} className="p-3 rounded bg-white/5 border border-white/5">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="font-semibold text-sm">{bp.name}</span>
                                                    <span className="text-xs text-green-400 font-mono">{(bp.confidence * 100).toFixed(0)}% Conf.</span>
                                                </div>
                                                <p className="text-xs text-muted-foreground">{bp.description}</p>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>

                            <Card className="bg-green-950/20 border-green-500/20">
                                <CardHeader>
                                    <CardTitle className="text-green-400 flex items-center gap-2">
                                        <Target className="size-5" />
                                        Recommended Strategy
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-green-100/80">{analysisResult.recommended_strategy}</p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}

                {/* Customer Details Sheet/Modal (Simplified as fixed overlay for now or use Sheet if imported) */}
                {selectedCustomer && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedCustomer(null)}>
                        <div className="bg-[#0A0A0A] border border-white/10 rounded-xl shadow-2xl max-w-2xl w-full p-6 space-y-6" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-2xl font-bold">{selectedCustomer.company_name}</h3>
                                    <p className="text-muted-foreground">{selectedCustomer.industry} • {selectedCustomer.region}</p>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedCustomer(null)}>Close</Button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                                    <span className="text-xs text-muted-foreground uppercase tracking-widest">Total Spend</span>
                                    <div className="text-2xl font-mono text-green-400">${selectedCustomer.total_spend?.toLocaleString()}</div>
                                </div>
                                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                                    <span className="text-xs text-muted-foreground uppercase tracking-widest">Last Purchase</span>
                                    <div className="text-lg">{new Date(selectedCustomer.last_purchase_date).toLocaleDateString()}</div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                                    <h4 className="flex items-center gap-2 font-semibold text-indigo-400 mb-2">
                                        <TrendingUp className="size-4" /> Buying Pattern Analysis
                                    </h4>
                                    <p className="text-sm leading-relaxed">
                                        {selectedCustomer.ai_buying_pattern || "Analysis pending..."}
                                    </p>
                                </div>

                                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                                    <h4 className="flex items-center gap-2 font-semibold text-green-400 mb-2">
                                        <Target className="size-4" /> Marketing Strategy Advice
                                    </h4>
                                    <p className="text-sm leading-relaxed">
                                        {selectedCustomer.ai_strategy_advice || "No specific strategy generated."}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setSelectedCustomer(null)}>Dismiss</Button>
                                <Button className="bg-white text-black hover:bg-gray-200">View in CRM</Button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
