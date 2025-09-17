import { Box, Typography, Grid, Button } from '@mui/material'
import { CompareArrows as CompareIcon } from '@mui/icons-material'
import PageLayout, { StandardCard, StandardGrid } from '../layouts/PageLayout'

const Reconciliation = () => {
  return (
    <PageLayout
      header={{
        title: "Reconciliation Engine",
        subtitle: "Automated matching and discrepancy identification for inventory and receivables",
        action: (
          <Button
            variant="contained"
            startIcon={<CompareIcon />}
            size="large"
          >
            Run Reconciliation
          </Button>
        )
      }}
    >
      <StandardGrid>
        <Grid item xs={12}>
          <StandardCard
            title="Reconciliation Overview"
            subtitle="This page will contain the reconciliation engine interface including:"
          >
            <StandardGrid spacing={2}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Automated Matching
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Inventory vs. sales matching<br/>
                      • Receivables vs. payments<br/>
                      • Returns vs. stock adjustments<br/>
                      • Exception identification
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Discrepancy Management
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Leakage detection<br/>
                      • Variance analysis<br/>
                      • Investigation workflows<br/>
                      • Resolution tracking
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

export default Reconciliation 