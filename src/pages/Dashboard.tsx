import React from 'react'
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  Avatar,
} from '@mui/material'
import {
  TrendingUp,
  People,
  Inventory,
  AccountBalance,
  Warning,
  CheckCircle,
} from '@mui/icons-material'

const Dashboard = () => {
  // Mock data for the prototype
  const metrics = {
    totalPartners: 156,
    activeInventory: 2847,
    monthlySales: 12450000,
    outstandingReceivables: 8900000,
    reconciliationProgress: 75,
    alerts: 12,
  }

  const recentActivities = [
    { id: 1, type: 'inventory', message: 'New stock placed at Mumbai Central', time: '2 hours ago', status: 'success' },
    { id: 2, type: 'sales', message: 'Sales data received from Delhi Partner', time: '4 hours ago', status: 'success' },
    { id: 3, type: 'reconciliation', message: 'Discrepancy found in Chennai inventory', time: '6 hours ago', status: 'warning' },
    { id: 4, type: 'returns', message: 'Returns processed from Bangalore', time: '1 day ago', status: 'success' },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'success'
      case 'warning': return 'warning'
      case 'error': return 'error'
      default: return 'default'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle fontSize="small" />
      case 'warning': return <Warning fontSize="small" />
      default: return <CheckCircle fontSize="small" />
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        SIS Management Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Overview of Store in Store operations and key performance indicators
      </Typography>

      {/* Key Metrics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <People />
                </Avatar>
                <Typography variant="h6" color="text.secondary">
                  Active Partners
                </Typography>
              </Box>
              <Typography variant="h4" component="div">
                {metrics.totalPartners}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Across 24 cities
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <Inventory />
                </Avatar>
                <Typography variant="h6" color="text.secondary">
                  Active Inventory
                </Typography>
              </Box>
              <Typography variant="h4" component="div">
                {metrics.activeInventory.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Units in circulation
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <TrendingUp />
                </Avatar>
                <Typography variant="h6" color="text.secondary">
                  Monthly Sales
                </Typography>
              </Box>
              <Typography variant="h4" component="div">
                {formatCurrency(metrics.monthlySales)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                +12% from last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <AccountBalance />
                </Avatar>
                <Typography variant="h6" color="text.secondary">
                  Outstanding
                </Typography>
              </Box>
              <Typography variant="h4" component="div">
                {formatCurrency(metrics.outstandingReceivables)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Receivables pending
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Reconciliation Progress */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Reconciliation Progress
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4" component="div" sx={{ mr: 2 }}>
                  {metrics.reconciliationProgress}%
                </Typography>
                <Chip 
                  label={metrics.reconciliationProgress >= 80 ? 'On Track' : 'In Progress'} 
                  color={metrics.reconciliationProgress >= 80 ? 'success' : 'warning'}
                  size="small"
                />
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={metrics.reconciliationProgress} 
                sx={{ height: 8, borderRadius: 4 }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {156 - Math.floor((metrics.reconciliationProgress / 100) * 156)} partners pending
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Alerts
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4" component="div" sx={{ mr: 2 }}>
                  {metrics.alerts}
                </Typography>
                <Chip 
                  label="Requires Attention" 
                  color="warning"
                  size="small"
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Inventory discrepancies, delayed payments, and data inconsistencies
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Chip label="3 High Priority" color="error" size="small" sx={{ mr: 1 }} />
                <Chip label="6 Medium Priority" color="warning" size="small" sx={{ mr: 1 }} />
                <Chip label="3 Low Priority" color="info" size="small" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activities */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Activities
              </Typography>
              <Box>
                {recentActivities.map((activity) => (
                  <Box
                    key={activity.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      py: 1.5,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 'none' },
                    }}
                  >
                    <Chip
                      icon={getStatusIcon(activity.status)}
                      label={activity.type}
                      color={getStatusColor(activity.status)}
                      size="small"
                      sx={{ mr: 2, minWidth: 80 }}
                    />
                    <Typography variant="body2" sx={{ flexGrow: 1 }}>
                      {activity.message}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {activity.time}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Dashboard 