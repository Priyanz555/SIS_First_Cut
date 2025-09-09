import React from 'react'
import { Box, Typography, Card, CardContent, Grid, Button } from '@mui/material'
import { BarChart as ChartIcon, GetApp as DownloadIcon } from '@mui/icons-material'

const Reports = () => {
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Reports & Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Business intelligence and operational insights for SIS operations
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          size="large"
        >
          Export Reports
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Analytics Overview
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                This page will contain the reporting and analytics interface including:
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Operational Reports
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Partner performance metrics<br/>
                      • Inventory turnover rates<br/>
                      • Sales trend analysis<br/>
                      • Operational efficiency
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Financial Reports
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Revenue analysis<br/>
                      • Cost structure breakdown<br/>
                      • Working capital metrics<br/>
                      • Profitability analysis
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Interactive Dashboards
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Real-time KPIs<br/>
                      • Customizable widgets<br/>
                      • Drill-down capabilities<br/>
                      • Mobile-responsive views
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Reports 