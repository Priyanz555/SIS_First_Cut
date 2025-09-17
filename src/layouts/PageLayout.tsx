import React from 'react'
import { Box, Typography, Card, CardContent, Grid } from '@mui/material'

interface PageHeaderProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
}

interface PageLayoutProps {
  children: React.ReactNode
  header?: PageHeaderProps
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, action }) => {
  return (
    <Box sx={{ mb: 4 }}>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'flex-start', 
        justifyContent: 'space-between', 
        mb: 2,
        flexWrap: 'wrap',
        gap: 2
      }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '600px' }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {action && (
          <Box sx={{ flexShrink: 0 }}>
            {action}
          </Box>
        )}
      </Box>
    </Box>
  )
}

const PageLayout: React.FC<PageLayoutProps> = ({ 
  children, 
  header, 
  maxWidth = 'xl' 
}) => {
  return (
    <Box sx={{ 
      width: '100%',
      maxWidth: maxWidth ? '100%' : 'none',
      mx: 'auto',
      px: { xs: 0, sm: 1, md: 2 }
    }}>
      {header && <PageHeader {...header} />}
      
      <Box sx={{ 
        maxWidth: maxWidth ? `${maxWidth}px` : 'none',
        mx: maxWidth ? 'auto' : 0,
        width: '100%'
      }}>
        {children}
      </Box>
    </Box>
  )
}

// Standard card component with consistent styling
export const StandardCard: React.FC<{
  children: React.ReactNode
  title?: string
  subtitle?: string
  action?: React.ReactNode
  sx?: any
}> = ({ children, title, subtitle, action, sx = {} }) => {
  return (
    <Card sx={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      ...sx 
    }}>
      {(title || action) && (
        <Box sx={{ 
          p: 3, 
          pb: title ? 2 : 3,
          borderBottom: title ? '1px solid' : 'none',
          borderColor: 'divider'
        }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'flex-start', 
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1
          }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {title && (
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography variant="body2" color="text.secondary">
                  {subtitle}
                </Typography>
              )}
            </Box>
            {action && (
              <Box sx={{ flexShrink: 0 }}>
                {action}
              </Box>
            )}
          </Box>
        </Box>
      )}
      <CardContent sx={{ 
        flex: 1, 
        p: 3,
        '&:last-child': { pb: 3 }
      }}>
        {children}
      </CardContent>
    </Card>
  )
}

// Standard grid container with consistent spacing
export const StandardGrid: React.FC<{
  children: React.ReactNode
  spacing?: number
  sx?: any
}> = ({ children, spacing = 3, sx = {} }) => {
  return (
    <Grid container spacing={spacing} sx={sx}>
      {children}
    </Grid>
  )
}

// Standard section with consistent spacing
export const StandardSection: React.FC<{
  children: React.ReactNode
  title?: string
  subtitle?: string
  sx?: any
}> = ({ children, title, subtitle, sx = {} }) => {
  return (
    <Box sx={{ mb: 4, ...sx }}>
      {(title || subtitle) && (
        <Box sx={{ mb: 3 }}>
          {title && (
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="body1" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
      {children}
    </Box>
  )
}

export default PageLayout