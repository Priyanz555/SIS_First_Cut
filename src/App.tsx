import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { Box } from '@mui/material'
import Layout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import Partners from './pages/Partners'
import Inventory from './pages/Inventory'
import SalesData from './pages/SalesData'
import Financials from './pages/Financials'
import Reconciliation from './pages/Reconciliation'
import Reports from './pages/Reports'
import SISAdmin from './pages/SISAdmin'

function App() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/sales-data" element={<SalesData />} />
          <Route path="/financials" element={<Financials />} />
          <Route path="/reconciliation" element={<Reconciliation />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/admin" element={<SISAdmin />} />
        </Routes>
      </Layout>
    </Box>
  )
}

export default App 