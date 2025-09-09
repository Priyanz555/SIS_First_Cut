import React, { useEffect, useMemo, useState } from 'react'
import { Box, Typography, Card, CardContent, Grid, Chip, Stack, Divider, TextField, InputAdornment, MenuItem, Select, FormControl, InputLabel, Table, TableHead, TableRow, TableCell, TableBody, TableSortLabel, TableContainer, Paper, Button, Accordion, AccordionSummary, AccordionDetails } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'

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
      const matchesQuery = q === '' ||
        r.partnerName.toLowerCase().includes(q) ||
        r.storeName.toLowerCase().includes(q) ||
        r.brandName.toLowerCase().includes(q)
      return matchesPartner && matchesQuery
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
  }, [scheduleRows, partnerFilter, query, orderBy, order])

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Finance: Uploads Tracker
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Monitor planner submissions by SIS Partner • Store • Brand combination.
      </Typography>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={1} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                placeholder="Search partner, store, brand, or file"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start">🔎</InputAdornment> }}
              />
            </Grid>
            <Grid item xs={12} md={5}>
              <FormControl fullWidth>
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
            <Grid item xs={12} md={2}>
              <Button fullWidth variant="outlined" onClick={() => {
                // Force reload from localStorage
                const event = new StorageEvent('storage', { key: LOCAL_STORAGE_KEY })
                window.dispatchEvent(event)
              }}>Refresh</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Accordion grouped by Partner */}
      <Stack spacing={1.5}>
        {Array.from(new Set(filtered.map(r => r.partnerName))).map(partner => {
          const partnerRows = filtered.filter(r => r.partnerName === partner)
          // Summaries
          const total = partnerRows.length
          const overdue = partnerRows.filter(r => r.status === 'Overdue').length
          const dueToday = partnerRows.filter(r => r.status === 'Due today').length
          const onTime = partnerRows.filter(r => r.status === 'On time').length
          return (
            <Accordion key={partner} disableGutters>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%', pr: 1 }}>
                  <Typography sx={{ flex: 1, fontWeight: 600 }}>{partner}</Typography>
                  <Chip size="small" label={`Total ${total}`} variant="outlined" />
                  {onTime > 0 && <Chip size="small" color="success" label={`On time ${onTime}`} />}
                  {dueToday > 0 && <Chip size="small" color="warning" label={`Due today ${dueToday}`} />}
                  {overdue > 0 && <Chip size="small" color="error" label={`Overdue ${overdue}`} />}
                  <Button size="small" variant="contained" disabled={partnerRows.every(r => !r.canReconcile)} onClick={(e) => { e.stopPropagation(); buildReconForPartner(partner) }}>Generate Reconciliation</Button>
                </Stack>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell onClick={() => handleSort('storeName')}><TableSortLabel active={orderBy==='storeName'} direction={orderBy==='storeName'?order:'asc'}>Store</TableSortLabel></TableCell>
                        <TableCell onClick={() => handleSort('brandName')}><TableSortLabel active={orderBy==='brandName'} direction={orderBy==='brandName'?order:'asc'}>Brand</TableSortLabel></TableCell>
                        <TableCell onClick={() => handleSort('plannerName')}><TableSortLabel active={orderBy==='plannerName'} direction={orderBy==='plannerName'?order:'asc'}>Planner</TableSortLabel></TableCell>
                        <TableCell onClick={() => handleSort('frequency')}><TableSortLabel active={orderBy==='frequency'} direction={orderBy==='frequency'?order:'asc'}>Frequency</TableSortLabel></TableCell>
                        <TableCell onClick={() => handleSort('lastUpload')}><TableSortLabel active={orderBy==='lastUpload'} direction={orderBy==='lastUpload'?order:'asc'}>Last Upload</TableSortLabel></TableCell>
                        <TableCell onClick={() => handleSort('nextDue')}><TableSortLabel active={orderBy==='nextDue'} direction={orderBy==='nextDue'?order:'asc'}>Next Due</TableSortLabel></TableCell>
                        <TableCell onClick={() => handleSort('period')}><TableSortLabel active={orderBy==='period'} direction={orderBy==='period'?order:'asc'}>Period</TableSortLabel></TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {partnerRows.map(r => (
                        <TableRow key={`${r.partnerName}-${r.storeName}-${r.brandName}`} hover>
                          <TableCell>{r.storeName}</TableCell>
                          <TableCell>{r.brandName}</TableCell>
                          <TableCell>{r.plannerName || '-'}</TableCell>
                          <TableCell>{r.frequency}</TableCell>
                          <TableCell>{r.lastUpload ? new Date(r.lastUpload).toLocaleString() : '-'}</TableCell>
                          <TableCell>{r.nextDue ? new Date(r.nextDue).toLocaleDateString() : '-'}</TableCell>
                          <TableCell>{r.period || '-'}</TableCell>
                          <TableCell>
                            {r.status === 'Overdue' && <Chip color="error" size="small" label="Overdue" />}
                            {r.status === 'Due today' && <Chip color="warning" size="small" label="Due today" />}
                            {r.status === 'On time' && <Chip color="success" size="small" label="On time" />}
                            {r.status === 'No data' && <Chip variant="outlined" size="small" label="No data" />}
                          </TableCell>
                          <TableCell align="right">
                            <Button size="small" variant="outlined" disabled={!r.canReconcile} onClick={() => alert(`Recon for ${r.partnerName} - ${r.storeName} - ${r.brandName} (prototype)`)}>Reconcile</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {partnerRows.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={8}>
                            <Typography variant="body2" color="text.secondary">No records.</Typography>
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
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">No records.</Typography>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Box>
  )
}

export default Financials 