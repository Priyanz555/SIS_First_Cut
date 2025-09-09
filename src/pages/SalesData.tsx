import React, { useEffect, useMemo, useState } from 'react'
import { Box, Typography, Card, CardContent, Grid, Button, FormControl, InputLabel, Select, MenuItem, Chip, OutlinedInput, Stack, TextField, Alert } from '@mui/material'
import { Upload as UploadIcon, CloudDownload as DownloadIcon } from '@mui/icons-material'

type Partner = {
  id: string
  name: string
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly'
}

type Store = {
  id: string
  name: string
  partnerId: string
}

type Brand = {
  id: string
  name: string
}

type Submission = {
  id: string
  partnerId: string
  partnerName: string
  storeIds: string[]
  storeNames: string[]
  brandIds: string[]
  brandNames: string[]
  fileName: string
  uploadedAt: string
  plannerName?: string
  csvHeaders?: string[]
  csvPreviewRows?: Array<Record<string, string>>
}

const LOCAL_STORAGE_KEY = 'sis_planner_submissions'

const SalesData = () => {
  // Load SIS Admin datasets from localStorage
  const [adminPartners, setAdminPartners] = useState<any[]>([])
  const [adminBrandMappings, setAdminBrandMappings] = useState<any[]>([])

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem('sis_admin_partners') || '[]')
      setAdminPartners(Array.isArray(p) ? p : [])
    } catch {
      setAdminPartners([])
    }
    try {
      const m = JSON.parse(localStorage.getItem('sis_admin_brand_mappings') || '[]')
      setAdminBrandMappings(Array.isArray(m) ? m : [])
    } catch {
      setAdminBrandMappings([])
    }
  }, [])

  const partners: Partner[] = useMemo(() => (
    (adminPartners || []).map((p: any) => ({
      id: String(p.id ?? p.partnerName),
      name: String(p.partnerName || ''),
      frequency: (p.submissionFrequency || 'Weekly') as Partner['frequency'],
    }))
  ), [adminPartners])

  const stores: Store[] = useMemo(() => (
    (adminPartners || []).flatMap((p: any) => {
      const pid = String(p.id ?? p.partnerName)
      const list: any[] = Array.isArray(p.stores) ? p.stores : []
      return list.map((s: any) => ({ id: String(s.name), name: String(s.name), partnerId: pid }))
    })
  ), [adminPartners])

  // Brands available are driven by brand mappings for the selected partner (and optionally stores)
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('')
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>([])
  const brands: Brand[] = useMemo(() => {
    if (!selectedPartnerId) return []
    const partnerName = partners.find(p => p.id === selectedPartnerId)?.name || ''
    const relevant = (adminBrandMappings || []).filter((m: any) => String(m.sisPartnerName) === partnerName)
    const filtered = selectedStoreIds.length > 0
      ? relevant.filter((m: any) => selectedStoreIds.includes(String(m.storeName)))
      : relevant
    const uniqueNames = Array.from(new Set(filtered.map((m: any) => String(m.brandName))))
    return uniqueNames.map(n => ({ id: n, name: n }))
  }, [adminBrandMappings, partners, selectedPartnerId, selectedStoreIds])

  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>([])
  const [file, setFile] = useState<File | null>(null)
  const [fileText, setFileText] = useState<string>('')
  const [note, setNote] = useState<string>('')
  const [plannerName, setPlannerName] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [submissions, setSubmissions] = useState<Submission[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  const selectedPartner = useMemo(() => partners.find(p => p.id === selectedPartnerId) || null, [partners, selectedPartnerId])
  const availableStores = useMemo(() => stores.filter(s => s.partnerId === selectedPartnerId), [stores, selectedPartnerId])
  const selectedStoreNames = useMemo(() => availableStores.filter(s => selectedStoreIds.includes(s.id)).map(s => s.name), [availableStores, selectedStoreIds])
  const selectedBrandNames = useMemo(() => brands.filter(b => selectedBrandIds.includes(b.id)).map(b => b.name), [brands, selectedBrandIds])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('')
    setSuccess('')
    const f = e.target.files?.[0]
    if (!f) {
      setFile(null)
      return
    }
    const allowed = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    if (!allowed.includes(f.type)) {
      setError('Please upload a CSV or Excel file')
      setFile(null)
      return
    }
    setFile(f)
    // Best-effort load first KBs for header preview
    f.text().then(txt => setFileText(txt)).catch(() => setFileText(''))
  }

  const resetForm = () => {
    setSelectedPartnerId('')
    setSelectedStoreIds([])
    setSelectedBrandIds([])
    setFile(null)
    setNote('')
    setPlannerName('')
  }

  const saveSubmissions = (list: Submission[]) => {
    setSubmissions(list)
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list))
  }

  const handleUpload = () => {
    setError('')
    setSuccess('')
    if (!selectedPartnerId) {
      setError('Select a SIS Partner')
      return
    }
    if (selectedStoreIds.length === 0) {
      setError('Select at least one Store')
      return
    }
    if (selectedBrandIds.length === 0) {
      setError('Select at least one Brand')
      return
    }
    if (!file) {
      setError('Choose a CSV/XLSX file to upload')
      return
    }
    if (!plannerName.trim()) {
      setError('Enter Planner Name')
      return
    }

    const partnerName = partners.find(p => p.id === selectedPartnerId)?.name || ''
    // Try parse CSV preview
    const tryParseCsv = (text: string): { headers: string[]; rows: Array<Record<string, string>> } => {
      try {
        const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
        const lines = normalized.split('\n').filter(l => l.trim().length > 0)
        if (lines.length === 0) return { headers: [], rows: [] }
        const parseCsvLine = (line: string): string[] => {
          const result: string[] = []
          let current = ''
          let inQuotes = false
          let i = 0
          while (i < line.length) {
            const char = line[i]
            if (char === '"') {
              if (inQuotes && i + 1 < line.length && line[i + 1] === '"') { current += '"'; i += 2; continue }
              inQuotes = !inQuotes; i += 1; continue
            }
            if (char === ',' && !inQuotes) { result.push(current); current = ''; i += 1; continue }
            current += char; i += 1
          }
          result.push(current)
          return result.map(v => v.trim())
        }
        const headers = parseCsvLine(lines[0]).map(h => h.trim())
        const rows: Array<Record<string, string>> = []
        for (let idx = 1; idx < Math.min(lines.length, 21); idx += 1) {
          const values = parseCsvLine(lines[idx])
          if (values.every(v => v === '')) continue
          const obj: Record<string, string> = {}
          headers.forEach((h, i) => { obj[h] = values[i] ?? '' })
          rows.push(obj)
        }
        return { headers, rows }
      } catch { return { headers: [], rows: [] } }
    }

    const { headers: parsedHeaders, rows: previewRows } = fileText ? tryParseCsv(fileText) : { headers: [], rows: [] }

    const submission: Submission = {
      id: `${Date.now()}`,
      partnerId: selectedPartnerId,
      partnerName,
      storeIds: [...selectedStoreIds],
      storeNames: [...selectedStoreNames],
      brandIds: [...selectedBrandIds],
      brandNames: [...selectedBrandNames],
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
      plannerName: plannerName.trim(),
      csvHeaders: parsedHeaders,
      csvPreviewRows: previewRows,
    }

    const list = [submission, ...submissions]
    saveSubmissions(list)
    setSuccess('Upload recorded successfully')
    resetForm()
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Sales Data Upload
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Select partner, stores, and brands, then upload sales files.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            size="large"
            onClick={() => {
              // In a real app, fetch partner-specific template from backend
              const link = document.createElement('a')
              link.href = 'data:text/csv;charset=utf-8,Date,Store,Brand,SKU,Qty,Amount\n'
              link.download = 'sales_template.csv'
              link.click()
            }}
          >
            Download Template
          </Button>
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            size="large"
            onClick={handleUpload}
          >
            Upload
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                {error && <Alert severity="error">{error}</Alert>}
                {success && <Alert severity="success">{success}</Alert>}

                <FormControl fullWidth>
                  <InputLabel id="partner-label">SIS Partner</InputLabel>
                  <Select
                    labelId="partner-label"
                    label="SIS Partner"
                    value={selectedPartnerId}
                    onChange={(e) => {
                      setSelectedPartnerId(e.target.value)
                      setSelectedStoreIds([])
                    }}
                  >
                    {partners.map(p => (
                      <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Partner Frequency"
                  value={selectedPartner ? selectedPartner.frequency : ''}
                  InputProps={{ readOnly: true }}
                />

                <FormControl fullWidth disabled={!selectedPartnerId}>
                  <InputLabel id="stores-label">Stores</InputLabel>
                  <Select
                    labelId="stores-label"
                    multiple
                    value={selectedStoreIds}
                    onChange={(e) => setSelectedStoreIds(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value as string[])}
                    input={<OutlinedInput label="Stores" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(selected as string[]).map((value) => {
                          const store = availableStores.find(s => s.id === value)
                          return <Chip key={value} label={store ? store.name : value} />
                        })}
                      </Box>
                    )}
                  >
                    {availableStores.map(s => (
                      <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel id="brands-label">Brands</InputLabel>
                  <Select
                    labelId="brands-label"
                    multiple
                    value={selectedBrandIds}
                    onChange={(e) => setSelectedBrandIds(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value as string[])}
                    input={<OutlinedInput label="Brands" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(selected as string[]).map((value) => {
                          const brand = brands.find(b => b.id === value)
                          return <Chip key={value} label={brand ? brand.name : value} />
                        })}
                      </Box>
                    )}
                  >
                    {brands.map(b => (
                      <MenuItem key={b.id} value={b.id}>{b.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Button variant="outlined" component="label">
                  Choose File
                  <input hidden type="file" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" onChange={handleFileChange} />
                </Button>
                {file && <Typography variant="body2" color="text.secondary">Selected: {file.name}</Typography>}

                <TextField
                  label="Planner Name"
                  value={plannerName}
                  onChange={(e) => setPlannerName(e.target.value)}
                  required
                />

                <TextField
                  label="Notes (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  multiline
                  minRows={2}
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Submissions
              </Typography>
              <Stack spacing={1}>
                {submissions.length === 0 && (
                  <Typography variant="body2" color="text.secondary">No submissions yet.</Typography>
                )}
                {submissions.map(s => (
                  <Box key={s.id} sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle2">{s.partnerName} • {new Date(s.uploadedAt).toLocaleString()}</Typography>
                    <Typography variant="body2" color="text.secondary">Stores: {s.storeNames.join(', ') || s.storeIds.join(', ')}</Typography>
                    <Typography variant="body2" color="text.secondary">Brands: {s.brandNames.join(', ') || s.brandIds.join(', ')}</Typography>
                    <Typography variant="body2" color="text.secondary">File: {s.fileName}</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default SalesData 