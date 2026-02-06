
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Search, Sparkles, Building2, Globe, MapPin, ArrowRight } from 'lucide-react'
import { UserMenu } from '@/components/user-menu'

export default function ProspectDiscoveryPage() {
    const [searching, setSearching] = useState(false)
    const [prospects, setProspects] = useState<any[]>([])
    const [error, setError] = useState('')

    const findProspects = async () => {
        setSearching(true)
        setError('')
        try {
            const res = await fetch('/api/find-prospects', { method: 'POST' })
            const data = await res.json()

            if (data.success || data.prospects) {
                setProspects(data.prospects || [])
                if (data.warning) console.warn(data.warning)
            } else {
                setError(data.message || 'Failed to find prospects')
            }
        } catch (e) {
            setError('Network error')
        }
        setSearching(false)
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
                        <Button variant="ghost" size="sm" onClick={() => window.location.href = '/crm-intelligence'}>CRM Intelligence</Button>
                        <Button variant="secondary" size="sm" className="bg-white/10">Prospect Discovery</Button>
                        <div className="h-6 w-px bg-white/10"></div>
                        <UserMenu />
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-8 space-y-8">
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Prospect Discovery</h1>
                        <p className="text-muted-foreground text-lg">AI-powered look-alike search based on your best customers.</p>
                    </div>
                    <Button
                        size="lg"
                        onClick={findProspects}
                        disabled={searching}
                        className="bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/30"
                    >
                        {searching ? (
                            <>
                                <Sparkles className="size-4 mr-2 animate-spin" />
                                Scanning Universe...
                            </>
                        ) : (
                            <>
                                <Search className="size-4 mr-2" />
                                Find Look-alike Prospects
                            </>
                        )}
                    </Button>
                </div>

                {error && (
                    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                        {error}
                    </div>
                )}

                {/* Results Grid */}
                {prospects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                        {prospects.map((p, i) => (
                            <Card key={p.id || i} className="glass-panel border-white/5 bg-white/5 hover:bg-white/10 transition-colors group">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-lg">{p.company_name}</CardTitle>
                                        {i < 3 && <span className="px-2 py-0.5 rounded text-[10px] bg-green-500/20 text-green-400 border border-green-500/30">TOP MATCH</span>}
                                    </div>
                                    <CardDescription className="flex items-center gap-2">
                                        <Building2 className="size-3" /> {p.industry}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4 h-[60px]">
                                        {p.description || "No description available."}
                                    </p>

                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {(p.revenue_range) && (
                                            <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-400">
                                                {p.revenue_range}
                                            </span>
                                        )}
                                        {(p.employee_count) && (
                                            <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-400">
                                                {p.employee_count} employees
                                            </span>
                                        )}
                                    </div>

                                    <div className="pt-4 border-t border-white/5 flex justify-between items-center text-xs">
                                        <div className="text-indigo-400 flex items-center gap-1">
                                            <Sparkles className="size-3" />
                                            Strong Fit
                                        </div>
                                        <Button variant="ghost" size="sm" className="h-6 text-[10px] hover:text-white group-hover:bg-white/10">
                                            View Profile <ArrowRight className="size-3 ml-1" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    !searching && (
                        <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-2xl">
                            <div className="inline-flex size-16 rounded-full bg-white/5 items-center justify-center mb-4">
                                <Search className="size-8 text-muted-foreground opacity-50" />
                            </div>
                            <h3 className="text-lg font-medium text-muted-foreground">No prospects loaded</h3>
                            <p className="text-sm text-muted-foreground/50 mt-1 max-w-sm mx-auto">
                                Click "Find Look-alike Prospects" to use the AI engine to sweep the database for matches similar to your CRM best customers.
                            </p>
                        </div>
                    )
                )}
            </main>
        </div>
    )
}
