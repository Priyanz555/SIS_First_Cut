import { useEffect, useMemo, useState } from 'react'
import { 
  Box, Typography, Card, CardContent, Grid, Chip, Stack, TextField, 
  InputAdornment, MenuItem, Select, FormControl, InputLabel, Table, 
  TableHead, TableRow, TableCell, TableBody, TableSortLabel, TableContainer, 
  Paper, Button, Accordion, AccordionSummary, AccordionDetails, Avatar,
  IconButton, Tooltip
} from '@mui/material'
import PageLayout from '../layouts/PageLayout'
import { 
  ExpandMore as ExpandMoreIcon, 
  Business as BusinessIcon,
  Store as StoreIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  CloudDownload as DownloadIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material'

type UploadRow = {
  id: string
  partnerName: string
  storeNames: string[]
  brandNames: string[]
  uploadedAt: string
  fileName: string
  plannerName?: string
}

const LOCAL_STORAGE_KEY = 'sis_planner_submissions'
const ADMIN_PARTNERS_KEY = 'sis_admin_partners'
const ADMIN_MAPPINGS_KEY = 'sis_admin_brand_mappings'
const ADMIN_BRANDS_KEY = 'sis_admin_brands'
const ADMIN_ITEMS_KEY = 'sis_admin_items'
const FIELD_MAPPINGS_KEY = 'sis_admin_field_mappings'
const DATA_FORMAT_COLS_KEY = 'sis_admin_data_format_columns'

type Frequency = 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly'

type ScheduleRow = {
  id: string
  partnerName: string
  storeName: string
  brandName: string
  frequency: Frequency
  lastUpload?: string
  nextDue?: string
  status: 'On time' | 'Due today' | 'Overdue' | 'No data'
  plannerName?: string
  period?: string
  canReconcile: boolean
  reconciliationStatus: 'Not Ready' | 'Ready' | 'In Progress' | 'Completed'
  monthlyReconciliationDue?: string
}

type MonthlyReconciliation = {
  id: string
  month: string
  year: number
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue'
  dueDate: string
  completedDate?: string
  totalSubmissions: number
  reconciledSubmissions: number
  partnerCount: number
  storeCount: number
  brandCount: number
}

const addDays = (d: Date, days: number) => {
  const nd = new Date(d)
  nd.setDate(nd.getDate() + days)
  return nd
}

const addMonths = (d: Date, months: number) => {
  const nd = new Date(d)
  nd.setMonth(nd.getMonth() + months)
  return nd
}

const Financials = () => {
  const [rows, setRows] = useState<UploadRow[]>([])
  const [query, setQuery] = useState('')
  const [partnerFilter, setPartnerFilter] = useState<string>('all')
  const [adminPartners, setAdminPartners] = useState<any[]>([])
  const [brandMappings, setBrandMappings] = useState<any[]>([])
  const [brands, setBrands] = useState<any[]>([])
  const [items, setItems] = useState<any[]>([])
  const [fieldMappings, setFieldMappings] = useState<any | null>(null)
  const [dataFormatColumns, setDataFormatColumns] = useState<string[]>([])
  const [selectedMonth, setSelectedMonth] = useState<string>('all')
  const [brandFilter, setBrandFilter] = useState<string>('all')
  const [frequencyFilter, setFrequencyFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
        const parsed = raw ? JSON.parse(raw) : []
        const mapped: UploadRow[] = parsed.map((s: any) => ({
          id: s.id,
          partnerName: s.partnerName,
          storeNames: s.storeNames ?? s.storeIds ?? [],
          brandNames: s.brandNames ?? s.brandIds ?? [],
          uploadedAt: s.uploadedAt,
          fileName: s.fileName,
          plannerName: s.plannerName,
        }))
        setRows(mapped)
      } catch {
        setRows([])
      }
      try {
        const p = JSON.parse(localStorage.getItem(ADMIN_PARTNERS_KEY) || '[]')
        setAdminPartners(Array.isArray(p) ? p : [])
      } catch { setAdminPartners([]) }
      try {
        const m = JSON.parse(localStorage.getItem(ADMIN_MAPPINGS_KEY) || '[]')
        setBrandMappings(Array.isArray(m) ? m : [])
      } catch { setBrandMappings([]) }
      try {
        const b = JSON.parse(localStorage.getItem(ADMIN_BRANDS_KEY) || '[]')
        setBrands(Array.isArray(b) ? b : [])
      } catch { setBrands([]) }
      try {
        const it = JSON.parse(localStorage.getItem(ADMIN_ITEMS_KEY) || '[]')
        setItems(Array.isArray(it) ? it : [])
      } catch { setItems([]) }
      try {
        const fmRaw = localStorage.getItem(FIELD_MAPPINGS_KEY)
        const fm = fmRaw ? JSON.parse(fmRaw) : null
        setFieldMappings(fm)
      } catch { setFieldMappings(null) }
      try {
        const df = JSON.parse(localStorage.getItem(DATA_FORMAT_COLS_KEY) || '[]')
        setDataFormatColumns(Array.isArray(df) ? df : [])
      } catch { setDataFormatColumns([]) }
    }
    load()
    const onStorage = (e: StorageEvent) => {
      if ([LOCAL_STORAGE_KEY, ADMIN_PARTNERS_KEY, ADMIN_MAPPINGS_KEY, ADMIN_BRANDS_KEY, ADMIN_ITEMS_KEY, FIELD_MAPPINGS_KEY, DATA_FORMAT_COLS_KEY].includes(e.key || '')) load()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const downloadBlob = (content: string, fileName: string, contentType = 'text/csv;charset=utf-8;') => {
    const blob = new Blob([content], { type: contentType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const buildReconForPartner = (partnerName: string) => {
    const partnerRows = scheduleRows.filter(r => r.partnerName === partnerName && r.canReconcile)
    if (partnerRows.length === 0) { alert('No submissions to reconcile'); return }

    // Choose partner-specific mappings; fallback to GLOBAL; else empty
    const partnerFieldMappings: Array<any> = (fieldMappings && (fieldMappings[partnerName] || fieldMappings['GLOBAL'])) || []
    // Header order is Data Format columns if available; else mapping order
    const headerOrder: string[] = (dataFormatColumns && dataFormatColumns.length > 0) ? [...dataFormatColumns] : partnerFieldMappings.map((m: any) => m.finalField)
    const headerSet = new Set(headerOrder)
    const extraMasters = ['HSN', 'GST Rate', 'LC - MAP']
    extraMasters.forEach(h => { if (!headerSet.has(h)) headerOrder.push(h) })

    const csvLines: string[] = []
    csvLines.push(headerOrder.join(','))

    const findItem = (barcode?: string, sap?: string) => {
      const b = String(barcode || '').trim()
      const s = String(sap || '').trim()
      if (b) {
        const it = items.find((x: any) => String(x.eanCode) === b)
        if (it) return it
      }
      if (s) {
        const it = items.find((x: any) => String(x.articleCode) === s)
        if (it) return it
      }
      return undefined
    }

    const mapFinalToMapping = new Map<string, { sourceType: string, sourceField: string }>()
    partnerFieldMappings.forEach((m: any) => mapFinalToMapping.set(m.finalField, { sourceType: m.sourceType, sourceField: m.sourceField }))

    const rawSubmissions = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]')
    const getLastSubmission = (p: string, store: string, brand: string) => {
      const matches = rawSubmissions.filter((s: any) => s.partnerName === p && (s.storeNames?.includes(store) || s.storeIds?.includes(store)) && (s.brandNames?.includes(brand) || s.brandIds?.includes(brand)))
      if (matches.length === 0) return undefined
      return matches.reduce((acc: any, x: any) => (new Date(x.uploadedAt) > new Date(acc.uploadedAt) ? x : acc))
    }

    partnerRows.forEach(r => {
      const submission = getLastSubmission(r.partnerName, r.storeName, r.brandName)
      if (!submission) return
      const headers: string[] = submission.csvHeaders || []
      const preview: Array<Record<string, string>> = submission.csvPreviewRows || []
      if (headers.length === 0 || preview.length === 0) return

      preview.forEach(row => {
        const projected: Record<string, string> = {}
        headerOrder.forEach(h => {
          let value = ''
          const mapping = mapFinalToMapping.get(h)
          if (mapping) {
            if (mapping.sourceType === 'Partner File') {
              const sourceCol = mapping.sourceField
              if (sourceCol && sourceCol in row) value = String(row[sourceCol] ?? '')
            } else if (mapping.sourceType === 'Item Master') {
              const barcode = mapFinalToMapping.get('Barcode')?.sourceField ? String(row[mapFinalToMapping.get('Barcode')!.sourceField] || '') : ''
              const sap = mapFinalToMapping.get('SAP Code')?.sourceField ? String(row[mapFinalToMapping.get('SAP Code')!.sourceField] || '') : ''
              const item = findItem(barcode, sap)
              if (item) value = String((item as any)[mapping.sourceField] ?? '')
            } else if (mapping.sourceType === 'Brand Master') {
              const brandName = mapFinalToMapping.get('Brand')?.sourceField ? String(row[mapFinalToMapping.get('Brand')!.sourceField] || '') : r.brandName
              const brandRow = brands.find((b: any) => String(b.brandName) === brandName)
              if (brandRow) value = String((brandRow as any)[mapping.sourceField] ?? '')
            }
          }
          projected[h] = value
        })
        csvLines.push(headerOrder.map(h => {
          const v = projected[h] ?? ''
          const needsQuote = v.includes(',') || v.includes('"') || v.includes('\n')
          if (!needsQuote) return v
          return '"' + v.replace(/"/g, '""') + '"'
        }).join(','))
      })
    })

    const fileName = `${partnerName.replace(/\s+/g, '_').toLowerCase()}_reconciliation.csv`
    downloadBlob(csvLines.join('\n'), fileName)
  }

  const partnerOptions = useMemo(() => {
    const set = new Set<string>()
    rows.forEach(r => set.add(r.partnerName))
    return Array.from(set)
  }, [rows])

  const brandOptions = useMemo(() => {
    const set = new Set<string>()
    rows.forEach(r => {
      r.brandNames.forEach(brand => set.add(brand))
    })
    return Array.from(set)
  }, [rows])

  const frequencyOptions = useMemo(() => {
    return ['Daily', 'Weekly', 'Monthly', 'Quarterly']
  }, [])

  const statusOptions = useMemo(() => {
    return ['On time', 'Due today', 'Overdue', 'No data']
  }, [])

  // Generate monthly reconciliations
  const generateMonthlyReconciliations = useMemo(() => {
    const reconciliations: MonthlyReconciliation[] = []
    const currentDate = new Date()
    
    // Generate reconciliations for current and previous 6 months
    for (let i = 0; i < 7; i++) {
      const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthName = monthDate.toLocaleString('default', { month: 'long' })
      const year = monthDate.getFullYear()
      
      // Monthly reconciliation is due on the 5th of the following month
      const dueDate = new Date(year, monthDate.getMonth() + 1, 5)
      const isOverdue = currentDate > dueDate && i === 0
      const isCurrentMonth = i === 0
      
      // Calculate submission counts for this month
      const monthStart = new Date(year, monthDate.getMonth(), 1)
      const monthEnd = new Date(year, monthDate.getMonth() + 1, 0, 23, 59, 59)
      
      const monthSubmissions = rows.filter(r => {
        const uploadDate = new Date(r.uploadedAt)
        return uploadDate >= monthStart && uploadDate <= monthEnd
      })
      
      const uniquePartners = new Set(monthSubmissions.map(s => s.partnerName))
      const uniqueStores = new Set(monthSubmissions.flatMap(s => s.storeNames))
      const uniqueBrands = new Set(monthSubmissions.flatMap(s => s.brandNames))
      
      reconciliations.push({
        id: `recon_${year}_${monthDate.getMonth() + 1}`,
        month: monthName,
        year,
        status: isOverdue ? 'Overdue' : isCurrentMonth ? 'Pending' : 'Completed',
        dueDate: dueDate.toISOString(),
        totalSubmissions: monthSubmissions.length,
        reconciledSubmissions: 0, // This would be calculated based on actual reconciliation status
        partnerCount: uniquePartners.size,
        storeCount: uniqueStores.size,
        brandCount: uniqueBrands.size
      })
    }
    
    return reconciliations
  }, [rows])

  // Build schedule rows from Admin brand mappings (Partner x Store x Brand), paired with last upload from rows
  const scheduleRows = useMemo<ScheduleRow[]>(() => {
    const now = new Date()
    const freqOf = (partnerName: string): Frequency => {
      const p = (adminPartners || []).find((x: any) => String(x.partnerName) === partnerName)
      const f = (p?.submissionFrequency as Frequency) || 'Weekly'
      return f
    }
    const lastUploadFor = (partner: string, store: string, brand: string): UploadRow | undefined => {
      const matches = rows.filter(r => (
        r.partnerName === partner &&
        r.storeNames.includes(store) &&
        r.brandNames.includes(brand)
      ))
      if (matches.length === 0) return undefined
      const latest = matches.reduce((acc, x) => (new Date(x.uploadedAt) > new Date(acc.uploadedAt) ? x : acc))
      return latest
    }
    const nextDueFrom = (last: Date | undefined, f: Frequency): Date | undefined => {
      if (!last) return undefined
      if (f === 'Daily') return addDays(last, 1)
      if (f === 'Weekly') return addDays(last, 7)
      if (f === 'Monthly') return addMonths(last, 1)
      if (f === 'Quarterly') return addMonths(last, 3)
      return undefined
    }

    // Calculate monthly reconciliation due date (5th of following month)
    const getMonthlyReconciliationDue = (date: Date): string => {
      const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 5)
      return nextMonth.toISOString()
    }

    const list: ScheduleRow[] = (brandMappings || []).map((m: any, idx: number) => {
      const partner = String(m.sisPartnerName)
      const store = String(m.storeName)
      const brand = String(m.brandName)
      const freq = freqOf(partner)
      const last = lastUploadFor(partner, store, brand)
      const lastDate = last ? new Date(last.uploadedAt) : undefined
      const next = nextDueFrom(lastDate, freq)
      let status: ScheduleRow['status'] = 'No data'
      if (lastDate && next) {
        const startOfToday = new Date(now)
        startOfToday.setHours(0, 0, 0, 0)
        const endOfToday = new Date(now)
        endOfToday.setHours(23, 59, 59, 999)
        if (now > next) status = 'Overdue'
        else if (next >= startOfToday && next <= endOfToday) status = 'Due today'
        else status = 'On time'
      }
      
      // Build period label
      let period: string | undefined
      if (freq === 'Weekly') {
        // Compute week range based on next due or last upload week
        const base = next ? new Date(next) : (lastDate ? new Date(lastDate) : undefined)
        if (base) {
          const day = base.getDay() || 7 // Monday=1..Sunday=7
          const monday = new Date(base)
          monday.setDate(base.getDate() - (day - 1))
          const sunday = new Date(monday)
          sunday.setDate(monday.getDate() + 6)
          period = `${monday.toLocaleDateString()} - ${sunday.toLocaleDateString()}`
        }
      } else if (freq === 'Daily') {
        const ref = next ? new Date(next) : (lastDate ? new Date(lastDate) : undefined)
        period = ref ? ref.toLocaleDateString() : undefined
      } else if (freq === 'Monthly' || freq === 'Quarterly') {
        const ref = next ? new Date(next) : (lastDate ? new Date(lastDate) : undefined)
        if (ref) period = `${ref.toLocaleString(undefined, { month: 'short' })} ${ref.getFullYear()}`
      }

      // Determine reconciliation status
      let reconciliationStatus: ScheduleRow['reconciliationStatus'] = 'Not Ready'
      if (last) {
        const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        const lastUploadMonth = new Date(lastDate!.getFullYear(), lastDate!.getMonth(), 1)
        
        // Check if this submission is from current month and ready for reconciliation
        if (lastUploadMonth.getTime() === currentMonth.getTime()) {
          reconciliationStatus = 'Ready'
        } else if (lastUploadMonth < currentMonth) {
          reconciliationStatus = 'Completed' // Previous month data
        }
      }

      return {
        id: String(idx + 1),
        partnerName: partner,
        storeName: store,
        brandName: brand,
        frequency: freq,
        lastUpload: last?.uploadedAt,
        nextDue: next ? next.toISOString() : undefined,
        status,
        plannerName: (brands.find((b: any) => String(b.brandName) === brand)?.plannerName) || last?.plannerName,
        period,
        canReconcile: !!last,
        reconciliationStatus,
        monthlyReconciliationDue: lastDate ? getMonthlyReconciliationDue(lastDate) : undefined,
      }
    })

    return list
  }, [adminPartners, brandMappings, rows])

  const [orderBy, setOrderBy] = useState<keyof ScheduleRow>('nextDue')
  const [order, setOrder] = useState<'asc' | 'desc'>('asc')

  const handleSort = (column: keyof ScheduleRow) => {
    if (orderBy === column) setOrder(order === 'asc' ? 'desc' : 'asc')
    else { setOrderBy(column); setOrder('asc') }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const arr = scheduleRows.filter(r => {
      const matchesPartner = partnerFilter === 'all' || r.partnerName === partnerFilter
      const matchesBrand = brandFilter === 'all' || r.brandName === brandFilter
      const matchesFrequency = frequencyFilter === 'all' || r.frequency === frequencyFilter
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter
      const matchesQuery = q === '' ||
        r.partnerName.toLowerCase().includes(q) ||
        r.storeName.toLowerCase().includes(q) ||
        r.brandName.toLowerCase().includes(q)
      return matchesPartner && matchesBrand && matchesFrequency && matchesStatus && matchesQuery
    })
    const sorted = [...arr].sort((a, b) => {
      const dir = order === 'asc' ? 1 : -1
      const av = a[orderBy]
      const bv = b[orderBy]
      if (orderBy === 'nextDue' || orderBy === 'lastUpload') {
        const ad = av ? new Date(String(av)).getTime() : 0
        const bd = bv ? new Date(String(bv)).getTime() : 0
        return (ad - bd) * dir
      }
      return String(av ?? '').localeCompare(String(bv ?? '')) * dir
    })
    return sorted
  }, [scheduleRows, partnerFilter, brandFilter, frequencyFilter, statusFilter, query, orderBy, order])

  return (
    <PageLayout
      header={{
        title: "Financial Reconciliation",
        subtitle: "Monitor and reconcile planner submissions across all SIS Partners, Stores, and Brands",
        action: (
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="month-filter-label">Filter by Month</InputLabel>
            <Select
              labelId="month-filter-label"
              label="Filter by Month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <MenuItem value="all">All Months</MenuItem>
              {generateMonthlyReconciliations.map((recon) => (
                <MenuItem key={recon.id} value={recon.id}>
                  {recon.month} {recon.year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )
      }}
    >



      {/* Enhanced Filtering Section */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrendingUpIcon color="primary" />
            Filter & Search
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                placeholder="Search partner, store, brand, or file"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                InputProps={{ 
                  startAdornment: <InputAdornment position="start">🔎</InputAdornment> 
                }}
                variant="outlined"
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="partner-filter-label">Filter by Partner</InputLabel>
                <Select
                  labelId="partner-filter-label"
                  label="Filter by Partner"
                  value={partnerFilter}
                  onChange={(e) => setPartnerFilter(e.target.value)}
                >
                  <MenuItem value="all">All Partners</MenuItem>
                  {partnerOptions.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="brand-filter-label">Filter by Brand</InputLabel>
                <Select
                  labelId="brand-filter-label"
                  label="Filter by Brand"
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                >
                  <MenuItem value="all">All Brands</MenuItem>
                  {brandOptions.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="frequency-filter-label">Filter by Frequency</InputLabel>
                <Select
                  labelId="frequency-filter-label"
                  label="Filter by Frequency"
                  value={frequencyFilter}
                  onChange={(e) => setFrequencyFilter(e.target.value)}
                >
                  <MenuItem value="all">All Frequencies</MenuItem>
                  {frequencyOptions.map(f => <MenuItem key={f} value={f}>{f}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="status-filter-label">Filter by Status</InputLabel>
                <Select
                  labelId="status-filter-label"
                  label="Filter by Status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  {statusOptions.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button 
                  variant="outlined" 
                  startIcon={<RefreshIcon />}
                  onClick={() => {
                    // Force reload from localStorage
                    const event = new StorageEvent('storage', { key: LOCAL_STORAGE_KEY })
                    window.dispatchEvent(event)
                  }}
                  sx={{ flex: { xs: 1, sm: 'none' }, minWidth: { sm: 'auto' } }}
                >
                  Refresh
                </Button>
                <Tooltip title="Export all data">
                  <IconButton 
                    onClick={() => {
                      // Export functionality
                      const csvData = filtered.map(row => ({
                        Partner: row.partnerName,
                        Store: row.storeName,
                        Brand: row.brandName,
                        Frequency: row.frequency,
                        Status: row.status,
                        'Last Upload': row.lastUpload ? new Date(row.lastUpload).toLocaleString() : '-',
                        'Next Due': row.nextDue ? new Date(row.nextDue).toLocaleDateString() : '-',
                        Planner: row.plannerName || '-'
                      }))
                      
                      const headers = Object.keys(csvData[0] || {})
                      const csvContent = [
                        headers.join(','),
                        ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
                      ].join('\n')
                      
                      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = 'financial_reconciliation_report.csv'
                      document.body.appendChild(a)
                      a.click()
                      document.body.removeChild(a)
                      URL.revokeObjectURL(url)
                    }}
                  >
                    <DownloadIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Enhanced Accordion grouped by Partner */}
      <Stack spacing={2}>
        {Array.from(new Set(filtered.map(r => r.partnerName))).map(partner => {
          const partnerRows = filtered.filter(r => r.partnerName === partner)
          // Summaries
          const total = partnerRows.length
          const overdue = partnerRows.filter(r => r.status === 'Overdue').length
          const dueToday = partnerRows.filter(r => r.status === 'Due today').length
          const onTime = partnerRows.filter(r => r.status === 'On time').length
          const noData = partnerRows.filter(r => r.status === 'No data').length
          const canReconcile = partnerRows.some(r => r.canReconcile)
          
          return (
            <Accordion key={partner} sx={{ border: 1, borderColor: 'divider', '&:before': { display: 'none' } }}>
              <AccordionSummary 
                expandIcon={<ExpandMoreIcon />}
                sx={{ 
                  bgcolor: 'grey.50',
                  '&:hover': { bgcolor: 'grey.100' },
                  '&.Mui-expanded': { bgcolor: 'primary.light', color: 'primary.contrastText' }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', pr: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                    <BusinessIcon />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                      {partner}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                      <Typography variant="body2" color="text.secondary">
                        {total} combinations • {partnerRows.filter(r => r.plannerName).length} planners
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        {onTime > 0 && (
                          <Chip 
                            icon={<CheckCircleIcon />}
                            label={`${onTime} on time`} 
                            color="success" 
                            size="small" 
                          />
                        )}
                        {dueToday > 0 && (
                          <Chip 
                            icon={<ScheduleIcon />}
                            label={`${dueToday} due today`} 
                            color="warning" 
                            size="small" 
                          />
                        )}
                        {overdue > 0 && (
                          <Chip 
                            icon={<ErrorIcon />}
                            label={`${overdue} overdue`} 
                            color="error" 
                            size="small" 
                          />
                        )}
                        {noData > 0 && (
                          <Chip 
                            icon={<WarningIcon />}
                            label={`${noData} no data`} 
                            color="default" 
                            size="small" 
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Button 
                      size="small" 
                      variant="contained" 
                      startIcon={<AssessmentIcon />}
                      disabled={!canReconcile} 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        buildReconForPartner(partner) 
                      }}
                      sx={{ 
                        textTransform: 'none',
                        fontWeight: 600
                      }}
                    >
                      Generate Reconciliation
                    </Button>
                  </Box>
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 0 }}>
                <Box sx={{ p: 2, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <StoreIcon sx={{ fontSize: 16 }} />
                    Store & Brand Combinations ({partnerRows.length})
                  </Typography>
                </Box>
                <TableContainer 
                  component={Paper} 
                  variant="outlined" 
                  sx={{ 
                    boxShadow: 'none',
                    overflowX: 'auto',
                    '&::-webkit-scrollbar': {
                      height: 8,
                    },
                    '&::-webkit-scrollbar-track': {
                      backgroundColor: 'grey.100',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      backgroundColor: 'grey.400',
                      borderRadius: 4,
                    },
                  }}
                >
                  <Table size="small" sx={{ minWidth: 800 }}>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.100' }}>
                        <TableCell 
                          onClick={() => handleSort('storeName')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='storeName'} 
                            direction={orderBy==='storeName'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Store
                          </TableSortLabel>
                        </TableCell>
                        <TableCell 
                          onClick={() => handleSort('brandName')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='brandName'} 
                            direction={orderBy==='brandName'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Brand
                          </TableSortLabel>
                        </TableCell>
                        <TableCell 
                          onClick={() => handleSort('plannerName')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='plannerName'} 
                            direction={orderBy==='plannerName'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Planner
                          </TableSortLabel>
                        </TableCell>
                        <TableCell 
                          onClick={() => handleSort('frequency')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='frequency'} 
                            direction={orderBy==='frequency'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Frequency
                          </TableSortLabel>
                        </TableCell>
                        <TableCell 
                          onClick={() => handleSort('lastUpload')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='lastUpload'} 
                            direction={orderBy==='lastUpload'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Last Upload
                          </TableSortLabel>
                        </TableCell>
                        <TableCell 
                          onClick={() => handleSort('nextDue')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='nextDue'} 
                            direction={orderBy==='nextDue'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Next Due
                          </TableSortLabel>
                        </TableCell>
                        <TableCell 
                          onClick={() => handleSort('period')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='period'} 
                            direction={orderBy==='period'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Period
                          </TableSortLabel>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell 
                          onClick={() => handleSort('reconciliationStatus')}
                          sx={{ 
                            fontWeight: 600, 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.200' }
                          }}
                        >
                          <TableSortLabel 
                            active={orderBy==='reconciliationStatus'} 
                            direction={orderBy==='reconciliationStatus'?order:'asc'}
                            sx={{ fontWeight: 600 }}
                          >
                            Reconciliation
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {partnerRows.map((r) => (
                        <TableRow 
                          key={`${r.partnerName}-${r.storeName}-${r.brandName}`} 
                          hover
                          sx={{ 
                            '&:hover': { bgcolor: 'action.hover' },
                            '&:nth-of-type(even)': { bgcolor: 'grey.25' }
                          }}
                        >
                          <TableCell sx={{ fontWeight: 500 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <StoreIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              {r.storeName}
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <BusinessIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              {r.brandName}
                            </Box>
                          </TableCell>
                          <TableCell>
                            {r.plannerName ? (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" fontWeight="medium">
                                  {r.plannerName}
                                </Typography>
                              </Box>
                            ) : (
                              <Typography variant="body2" color="text.disabled">
                                -
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={r.frequency} 
                              size="small" 
                              color="info" 
                              variant="outlined"
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell>
                            {r.lastUpload ? (
                              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                {new Date(r.lastUpload).toLocaleString()}
                              </Typography>
                            ) : (
                              <Typography variant="body2" color="text.disabled">
                                -
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {r.nextDue ? (
                              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                {new Date(r.nextDue).toLocaleDateString()}
                              </Typography>
                            ) : (
                              <Typography variant="body2" color="text.disabled">
                                -
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {r.period || '-'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {r.status === 'Overdue' && (
                              <Chip 
                                icon={<ErrorIcon />}
                                color="error" 
                                size="small" 
                                label="Overdue"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                            {r.status === 'Due today' && (
                              <Chip 
                                icon={<ScheduleIcon />}
                                color="warning" 
                                size="small" 
                                label="Due today"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                            {r.status === 'On time' && (
                              <Chip 
                                icon={<CheckCircleIcon />}
                                color="success" 
                                size="small" 
                                label="On time"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                            {r.status === 'No data' && (
                              <Chip 
                                icon={<WarningIcon />}
                                variant="outlined" 
                                size="small" 
                                label="No data"
                                color="default"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                          </TableCell>
                          <TableCell>
                            {r.reconciliationStatus === 'Ready' && (
                              <Chip 
                                icon={<CheckCircleIcon />}
                                color="success" 
                                size="small" 
                                label="Ready"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                            {r.reconciliationStatus === 'Not Ready' && (
                              <Chip 
                                icon={<WarningIcon />}
                                variant="outlined" 
                                size="small" 
                                label="Not Ready"
                                color="default"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                            {r.reconciliationStatus === 'Completed' && (
                              <Chip 
                                icon={<CheckCircleIcon />}
                                color="info" 
                                size="small" 
                                label="Completed"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                            {r.reconciliationStatus === 'In Progress' && (
                              <Chip 
                                icon={<ScheduleIcon />}
                                color="warning" 
                                size="small" 
                                label="In Progress"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                              <Tooltip title={r.canReconcile ? "Generate reconciliation report" : "No data available for reconciliation"}>
                                <Button 
                                  size="small" 
                                  variant="outlined" 
                                  startIcon={<AssessmentIcon />}
                                  disabled={!r.canReconcile} 
                                  onClick={() => alert(`Recon for ${r.partnerName} - ${r.storeName} - ${r.brandName} (prototype)`)}
                                  sx={{ 
                                    textTransform: 'none',
                                    fontWeight: 500
                                  }}
                                >
                                  Reconcile
                                </Button>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                      {partnerRows.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={10} sx={{ textAlign: 'center', py: 4 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                              <StoreIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
                              <Typography variant="body2" color="text.secondary">
                                No store combinations found for this partner
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </AccordionDetails>
            </Accordion>
          )
        })}
        {filtered.length === 0 && (
          <Card sx={{ textAlign: 'center', py: 6 }}>
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <AssessmentIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
                <Typography variant="h6" color="text.secondary">
                  No data available
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No partner combinations match your current filters
                </Typography>
                <Button 
                  variant="outlined" 
                  startIcon={<RefreshIcon />}
                  onClick={() => {
                    setQuery('')
                    setPartnerFilter('all')
                    setBrandFilter('all')
                    setFrequencyFilter('all')
                    setStatusFilter('all')
                    const event = new StorageEvent('storage', { key: LOCAL_STORAGE_KEY })
                    window.dispatchEvent(event)
                  }}
                  sx={{ mt: 2 }}
                >
                  Reset Filters
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}
      </Stack>
    </PageLayout>
  )
}

export default Financials 