import { Box, Typography, Grid, Button } from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import PageLayout, { StandardCard, StandardGrid } from '../layouts/PageLayout'

const Partners = () => {
  return (
    <PageLayout
      header={{
        title: "SIS Partners Management",
        subtitle: "Manage Store in Store partner relationships, contracts, and locations",
        action: (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            size="large"
          >
            Add New Partner
          </Button>
        )
      }}
    >
      <StandardGrid>
        <Grid item xs={12}>
          <StandardCard
            title="Partner Overview"
            subtitle="This page will contain the partner management interface including:"
          >
            <StandardGrid spacing={2}>
              <Grid item xs={12} md={6}>
                <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Partner Directory
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Partner listing with search and filters<br/>
                    • Partner details and contact information<br/>
                    • Contract status and renewal dates<br/>
                    • Performance metrics and ratings
                  </Typography>
                </Box>
              </Grid>
                
                <Grid item xs={12} md={6}>
                  <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Location Management
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      • Store locations and addresses<br/>
                      • Inventory placement tracking<br/>
                      • Geographic distribution map<br/>
                      • Territory management
                    </Typography>
                  </Box>
                </Grid>
              </StandardGrid>

              <Box sx={{ mt: 3, p: 2, bgcolor: 'info.50', borderRadius: 1 }}>
                <Typography variant="body2" color="info.main">
                  <strong>Note:</strong> This is a UI prototype. The actual partner management interface will be developed based on specific business requirements and stakeholder feedback.
                </Typography>
              </Box>
            </StandardCard>
          </Grid>
        </StandardGrid>
      </PageLayout>
    )
}

export default Partners 