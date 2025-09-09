import React from 'react'
import { Box, Typography, Card, CardContent, Grid, Button } from '@mui/material'
import { CompareArrows as CompareIcon, Warning as WarningIcon } from '@mui/icons-material'

const Reconciliation = () => {
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Reconciliation Engine
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Automated matching and discrepancy identification for inventory and receivables
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<CompareIcon />}
          size="large"
        >
          Run Reconciliation
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Reconciliation Overview
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                This page will contain the reconciliation engine interface including:
              </Typography>
              
              <Grid container spacing={2}>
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
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Reconciliation 