import { Box, Typography, Grid, Button } from '@mui/material'
import { GetApp as DownloadIcon } from '@mui/icons-material'
import PageLayout, { StandardCard, StandardGrid } from '../layouts/PageLayout'

const Reports = () => {
  return (
    <PageLayout
      header={{
        title: "Reports & Analytics",
        subtitle: "Business intelligence and operational insights for SIS operations",
        action: (
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            size="large"
          >
            Export Reports
          </Button>
        )
      }}
    >
      <StandardGrid>
        <Grid item xs={12}>
          <StandardCard
            title="Analytics Overview"
            subtitle="This page will contain the reporting and analytics interface including:"
          >
            <StandardGrid spacing={2}>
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
              </StandardGrid>
            </StandardCard>
          </Grid>
        </StandardGrid>
      </PageLayout>
    )
}

export default Reports 