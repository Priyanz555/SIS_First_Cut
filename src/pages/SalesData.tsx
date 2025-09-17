import { useEffect, useMemo, useState } from 'react'
import { 
  Box, Typography, Card, CardContent, Grid, Button, 
  Chip, Stack, TextField, Alert, Accordion, AccordionSummary, 
  AccordionDetails, Dialog, DialogTitle, DialogContent, DialogActions, 
  List, ListItem, ListItemText, ListItemIcon,
  Avatar, CardHeader, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, IconButton, Tooltip,
  FormControl, InputLabel, Select, MenuItem
} from '@mui/material'
import PageLayout, { StandardCard } from '../layouts/PageLayout'
import { 
  Upload as UploadIcon, CheckCircle as CheckCircleIcon, Error as ErrorIcon, 
  Warning as WarningIcon, ExpandMore as ExpandMoreIcon, Store as StoreIcon,
  Business as BusinessIcon, BrandingWatermark as BrandIcon,
  Refresh as RefreshIcon, Check as CheckIcon,
  Info as InfoIcon, Person as PersonIcon, Email as EmailIcon,
  Phone as PhoneIcon, Visibility as VisibilityIcon, CloudDownload as DownloadIcon,
  CalendarToday as CalendarIcon, Schedule as ScheduleIcon, Delete as DeleteIcon
} from '@mui/icons-material'

// Data models matching admin structure
interface StoreInfo {
  name: string
  city?: string
  location?: string
  sapCustomerCode?: string
  mobile?: string
  email?: string
}

type SubmissionFrequency = 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly'

interface SISPartnerItem {
  id: number
  partnerName: string
  contact: string
  stores: StoreInfo[]
  dataFormat: string
  submissionFrequency: SubmissionFrequency
  cycleStartDate?: string
  cycleEndDate?: string
  lastSubmissionDate?: string
}

interface Brand {
  id: string
  brandId: string
  brandName: string
  companyCode: string
  plannerName?: string
  plannerEmail?: string
  plannerMobile?: string
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

interface BrandMapping {
  id: string
  brandId: string
  brandName: string
  companyCode: string
  sisPartnerName: string
  storeName: string
  status: 'Active' | 'Inactive'
  createdAt: string
}

type UploadStatus = 'pending' | 'validating' | 'validated' | 'error' | 'confirmed' | 'processing' | 'completed'

type ValidationError = {
  type: 'missing_column' | 'invalid_data' | 'missing_store' | 'duplicate_data' | 'format_error'
  message: string
  details?: string
  row?: number
  column?: string
}

type UploadSubmission = {
  id: string
  brandId: string
  brandName: string
  partnerId: string
  partnerName: string
  storeIds: string[]
  storeNames: string[]
  fileName: string
  fileSize: number
  uploadedAt: string
  plannerName: string
  status: UploadStatus
  validationErrors: ValidationError[]
  missingStores: string[]
  csvHeaders: string[]
  csvPreviewRows: Array<Record<string, string>>
  submissionCycleId: string
  submissionCycleName: string
  isConfirmed: boolean
  confirmedAt?: string
  notes?: string
}

const LOCAL_STORAGE_KEY = 'sis_planner_submissions'

const SalesData = () => {
  // State management
  const [selectedBrand, setSelectedBrand] = useState<string>('')
  const [selectedPartner, setSelectedPartner] = useState<string>('')
  const [selectedStore, setSelectedStore] = useState<string>('')
  const [submissions, setSubmissions] = useState<UploadSubmission[]>([])
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const [showValidationDialog, setShowValidationDialog] = useState(false)
  const [currentSubmission, setCurrentSubmission] = useState<UploadSubmission | null>(null)
  const [plannerName] = useState('John Doe')
  const [expandedPartner, setExpandedPartner] = useState<string | false>(false)
  
  // Month filter state
  const [selectedMonth, setSelectedMonth] = useState<string>('all')

  // Load master data from localStorage (set by admin)
  const [partners, setPartners] = useState<SISPartnerItem[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [brandMappings, setBrandMappings] = useState<BrandMapping[]>([])

  // Load data on component mount
  useEffect(() => {
    // Load master data from admin section
    try {
      const savedPartners = localStorage.getItem('sis_admin_partners')
      if (savedPartners) {
        setPartners(JSON.parse(savedPartners))
      } else {
        // Create mock partners data for demo
        const mockPartners: SISPartnerItem[] = [
          {
            id: 1,
            partnerName: "Central Retail Corporation",
            contact: "Rajesh Kumar",
            stores: [
              { name: "Central Mall - Phoenix", city: "Mumbai", location: "Phoenix Mills", sapCustomerCode: "CENT001", mobile: "+91-9876543210", email: "rajesh@central.com" },
              { name: "Central Mall - Select City", city: "Delhi", location: "Select City Walk", sapCustomerCode: "CENT002", mobile: "+91-9876543211", email: "rajesh@central.com" },
              { name: "Central Mall - Forum", city: "Bangalore", location: "Forum Mall", sapCustomerCode: "CENT003", mobile: "+91-9876543212", email: "rajesh@central.com" }
            ],
            dataFormat: "Central Format v2",
            submissionFrequency: "Weekly",
            cycleStartDate: "2024-01-01",
            cycleEndDate: "2024-01-07",
            lastSubmissionDate: "2024-01-05"
          },
          {
            id: 2,
            partnerName: "Lifestyle International",
            contact: "Priya Sharma",
            stores: [
              { name: "Lifestyle Store - Connaught Place", city: "Delhi", location: "Connaught Place", sapCustomerCode: "LIFE001", mobile: "+91-9876543220", email: "priya@lifestyle.com" },
              { name: "Lifestyle Store - Bandra", city: "Mumbai", location: "Bandra Kurla Complex", sapCustomerCode: "LIFE002", mobile: "+91-9876543221", email: "priya@lifestyle.com" }
            ],
            dataFormat: "Lifestyle Format v1",
            submissionFrequency: "Daily",
            cycleStartDate: "2024-01-01",
            cycleEndDate: "2024-01-01",
            lastSubmissionDate: "2024-01-05"
          },
          {
            id: 3,
            partnerName: "Shoppers Stop",
            contact: "Amit Patel",
            stores: [
              { name: "Shoppers Stop - Andheri", city: "Mumbai", location: "Andheri West", sapCustomerCode: "SHOP001", mobile: "+91-9876543230", email: "amit@shoppersstop.com" },
              { name: "Shoppers Stop - Gurgaon", city: "Gurgaon", location: "Gurgaon Mall", sapCustomerCode: "SHOP002", mobile: "+91-9876543231", email: "amit@shoppersstop.com" },
              { name: "Shoppers Stop - Bangalore", city: "Bangalore", location: "Brigade Road", sapCustomerCode: "SHOP003", mobile: "+91-9876543232", email: "amit@shoppersstop.com" }
            ],
            dataFormat: "Standard v1",
            submissionFrequency: "Monthly",
            cycleStartDate: "2024-01-01",
            cycleEndDate: "2024-01-31",
            lastSubmissionDate: "2024-01-15"
          }
        ]
        setPartners(mockPartners)
        localStorage.setItem('sis_admin_partners', JSON.stringify(mockPartners))
      }
    } catch (error) {
      console.error('Error loading partners:', error)
    }

    try {
      const savedBrands = localStorage.getItem('sis_admin_brands')
      if (savedBrands) {
        setBrands(JSON.parse(savedBrands))
      } else {
        // Create mock brands data for demo
        const mockBrands: Brand[] = [
          {
            id: "brand_1",
            brandId: "BR001",
            brandName: "Allen Solly",
            companyCode: "AS001",
            plannerName: "John Doe",
            plannerEmail: "john.doe@reliance.com",
            plannerMobile: "+91-9876543001",
            status: "Active",
            createdAt: "2024-01-01T00:00:00Z",
            updatedAt: "2024-01-01T00:00:00Z"
          },
          {
            id: "brand_2",
            brandId: "BR002",
            brandName: "Van Heusen",
            companyCode: "VH001",
            plannerName: "John Doe",
            plannerEmail: "john.doe@reliance.com",
            plannerMobile: "+91-9876543001",
            status: "Active",
            createdAt: "2024-01-01T00:00:00Z",
            updatedAt: "2024-01-01T00:00:00Z"
          },
          {
            id: "brand_3",
            brandId: "BR003",
            brandName: "Peter England",
            companyCode: "PE001",
            plannerName: "John Doe",
            plannerEmail: "john.doe@reliance.com",
            plannerMobile: "+91-9876543001",
            status: "Active",
            createdAt: "2024-01-01T00:00:00Z",
            updatedAt: "2024-01-01T00:00:00Z"
          }
        ]
        setBrands(mockBrands)
        localStorage.setItem('sis_admin_brands', JSON.stringify(mockBrands))
      }
    } catch (error) {
      console.error('Error loading brands:', error)
    }

    try {
      const savedMappings = localStorage.getItem('sis_admin_brand_mappings')
      if (savedMappings) {
        setBrandMappings(JSON.parse(savedMappings))
      } else {
        // Create mock brand mappings for demo
        const mockMappings: BrandMapping[] = [
          // Allen Solly mappings
          { id: "map_1", brandId: "BR001", brandName: "Allen Solly", companyCode: "AS001", sisPartnerName: "Central Retail Corporation", storeName: "Central Mall - Phoenix", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_2", brandId: "BR001", brandName: "Allen Solly", companyCode: "AS001", sisPartnerName: "Central Retail Corporation", storeName: "Central Mall - Select City", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_3", brandId: "BR001", brandName: "Allen Solly", companyCode: "AS001", sisPartnerName: "Central Retail Corporation", storeName: "Central Mall - Forum", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_4", brandId: "BR001", brandName: "Allen Solly", companyCode: "AS001", sisPartnerName: "Lifestyle International", storeName: "Lifestyle Store - Connaught Place", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_5", brandId: "BR001", brandName: "Allen Solly", companyCode: "AS001", sisPartnerName: "Lifestyle International", storeName: "Lifestyle Store - Bandra", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          
          // Van Heusen mappings
          { id: "map_6", brandId: "BR002", brandName: "Van Heusen", companyCode: "VH001", sisPartnerName: "Central Retail Corporation", storeName: "Central Mall - Phoenix", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_7", brandId: "BR002", brandName: "Van Heusen", companyCode: "VH001", sisPartnerName: "Central Retail Corporation", storeName: "Central Mall - Select City", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_8", brandId: "BR002", brandName: "Van Heusen", companyCode: "VH001", sisPartnerName: "Shoppers Stop", storeName: "Shoppers Stop - Andheri", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_9", brandId: "BR002", brandName: "Van Heusen", companyCode: "VH001", sisPartnerName: "Shoppers Stop", storeName: "Shoppers Stop - Gurgaon", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_10", brandId: "BR002", brandName: "Van Heusen", companyCode: "VH001", sisPartnerName: "Shoppers Stop", storeName: "Shoppers Stop - Bangalore", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          
          // Peter England mappings
          { id: "map_11", brandId: "BR003", brandName: "Peter England", companyCode: "PE001", sisPartnerName: "Lifestyle International", storeName: "Lifestyle Store - Connaught Place", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_12", brandId: "BR003", brandName: "Peter England", companyCode: "PE001", sisPartnerName: "Lifestyle International", storeName: "Lifestyle Store - Bandra", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_13", brandId: "BR003", brandName: "Peter England", companyCode: "PE001", sisPartnerName: "Shoppers Stop", storeName: "Shoppers Stop - Andheri", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_14", brandId: "BR003", brandName: "Peter England", companyCode: "PE001", sisPartnerName: "Shoppers Stop", storeName: "Shoppers Stop - Gurgaon", status: "Active", createdAt: "2024-01-01T00:00:00Z" },
          { id: "map_15", brandId: "BR003", brandName: "Peter England", companyCode: "PE001", sisPartnerName: "Shoppers Stop", storeName: "Shoppers Stop - Bangalore", status: "Active", createdAt: "2024-01-01T00:00:00Z" }
        ]
        setBrandMappings(mockMappings)
        localStorage.setItem('sis_admin_brand_mappings', JSON.stringify(mockMappings))
      }
    } catch (error) {
      console.error('Error loading brand mappings:', error)
    }

    // Load submissions
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (saved) {
        setSubmissions(JSON.parse(saved))
      } else {
        // Create comprehensive mock submissions for demo scenarios
        const mockSubmissions: UploadSubmission[] = [
          // Allen Solly - Central Retail Corporation - All stores with different statuses
          {
            id: "sub_1",
            brandId: "brand_1",
            brandName: "Allen Solly",
            partnerId: "1",
            partnerName: "Central Retail Corporation",
            storeIds: ["Central Mall - Phoenix"],
            storeNames: ["Central Mall - Phoenix"],
            fileName: "allen_solly_central_phoenix_2024_01_05.csv",
            fileSize: 245760,
            uploadedAt: "2024-01-05T10:30:00Z",
            plannerName: "John Doe",
            status: "completed",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Date", "Store", "Brand", "SKU", "Quantity", "Amount"],
            csvPreviewRows: [
              { Date: "2024-01-05", Store: "Central Mall - Phoenix", Brand: "Allen Solly", SKU: "AS001", Quantity: "25", Amount: "12500" },
              { Date: "2024-01-05", Store: "Central Mall - Phoenix", Brand: "Allen Solly", SKU: "AS002", Quantity: "15", Amount: "7500" }
            ],
            submissionCycleId: "1",
            submissionCycleName: "Weekly",
            isConfirmed: true,
            confirmedAt: "2024-01-05T11:00:00Z",
            notes: "Weekly data submission completed successfully"
          },
          {
            id: "sub_2",
            brandId: "brand_1",
            brandName: "Allen Solly",
            partnerId: "1",
            partnerName: "Central Retail Corporation",
            storeIds: ["Central Mall - Select City"],
            storeNames: ["Central Mall - Select City"],
            fileName: "allen_solly_central_select_2024_01_05.csv",
            fileSize: 189440,
            uploadedAt: "2024-01-05T14:15:00Z",
            plannerName: "John Doe",
            status: "validated",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Date", "Store", "Brand", "SKU", "Quantity", "Amount"],
            csvPreviewRows: [
              { Date: "2024-01-05", Store: "Central Mall - Select City", Brand: "Allen Solly", SKU: "AS001", Quantity: "20", Amount: "10000" }
            ],
            submissionCycleId: "1",
            submissionCycleName: "Weekly",
            isConfirmed: false,
            notes: "Ready for confirmation"
          },
          {
            id: "sub_3",
            brandId: "brand_1",
            brandName: "Allen Solly",
            partnerId: "1",
            partnerName: "Central Retail Corporation",
            storeIds: ["Central Mall - Forum"],
            storeNames: ["Central Mall - Forum"],
            fileName: "allen_solly_central_forum_2024_01_05.csv",
            fileSize: 156720,
            uploadedAt: "2024-01-05T16:45:00Z",
            plannerName: "John Doe",
            status: "error",
            validationErrors: [
              {
                type: "missing_column",
                message: "Missing required column: Amount",
                details: "Required columns: Date, Store, Brand, SKU, Quantity, Amount"
              },
              {
                type: "invalid_data",
                message: "Invalid quantity in row 3",
                details: "Quantity must be a number, found: 'N/A'",
                row: 3,
                column: "quantity"
              }
            ],
            missingStores: [],
            csvHeaders: ["Date", "Store", "Brand", "SKU", "Quantity"],
            csvPreviewRows: [
              { Date: "2024-01-05", Store: "Central Mall - Forum", Brand: "Allen Solly", SKU: "AS001", Quantity: "18" }
            ],
            submissionCycleId: "1",
            submissionCycleName: "Weekly",
            isConfirmed: false,
            notes: "Validation failed - needs re-upload"
          },
          
          // Allen Solly - Lifestyle International - Mixed status
          {
            id: "sub_4",
            brandId: "brand_1",
            brandName: "Allen Solly",
            partnerId: "2",
            partnerName: "Lifestyle International",
            storeIds: ["Lifestyle Store - Connaught Place", "Lifestyle Store - Bandra"],
            storeNames: ["Lifestyle Store - Connaught Place", "Lifestyle Store - Bandra"],
            fileName: "allen_solly_lifestyle_all_2024_01_05.csv",
            fileSize: 312480,
            uploadedAt: "2024-01-05T09:20:00Z",
            plannerName: "John Doe",
            status: "completed",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Transaction Date", "Store ID", "Store Name", "Brand Code", "Product Code", "Units", "Net Sales", "Gross Sales"],
            csvPreviewRows: [
              { "Transaction Date": "2024-01-05", "Store ID": "LIFE001", "Store Name": "Lifestyle Store - Connaught Place", "Brand Code": "BR001", "Product Code": "AS001", "Units": "30", "Net Sales": "15000", "Gross Sales": "18000" }
            ],
            submissionCycleId: "2",
            submissionCycleName: "Daily",
            isConfirmed: true,
            confirmedAt: "2024-01-05T10:00:00Z",
            notes: "Daily data submission completed"
          },
          
          // Van Heusen - Central Retail Corporation - Recent uploads
          {
            id: "sub_5",
            brandId: "brand_2",
            brandName: "Van Heusen",
            partnerId: "1",
            partnerName: "Central Retail Corporation",
            storeIds: ["Central Mall - Phoenix", "Central Mall - Select City"],
            storeNames: ["Central Mall - Phoenix", "Central Mall - Select City"],
            fileName: "van_heusen_central_2024_01_05.csv",
            fileSize: 298560,
            uploadedAt: "2024-01-05T17:30:00Z",
            plannerName: "John Doe",
            status: "validated",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Date", "Store Code", "Store Name", "Brand", "SKU", "Qty", "Value", "MRP", "Discount"],
            csvPreviewRows: [
              { Date: "2024-01-05", "Store Code": "CENT001", "Store Name": "Central Mall - Phoenix", Brand: "Van Heusen", SKU: "VH001", Qty: "22", Value: "11000", MRP: "13200", Discount: "2200" }
            ],
            submissionCycleId: "1",
            submissionCycleName: "Weekly",
            isConfirmed: false,
            notes: "Awaiting confirmation"
          },
          
          // Van Heusen - Shoppers Stop - Processing status
          {
            id: "sub_6",
            brandId: "brand_2",
            brandName: "Van Heusen",
            partnerId: "3",
            partnerName: "Shoppers Stop",
            storeIds: ["Shoppers Stop - Andheri", "Shoppers Stop - Gurgaon", "Shoppers Stop - Bangalore"],
            storeNames: ["Shoppers Stop - Andheri", "Shoppers Stop - Gurgaon", "Shoppers Stop - Bangalore"],
            fileName: "van_heusen_shoppers_all_2024_01_05.csv",
            fileSize: 445120,
            uploadedAt: "2024-01-05T15:45:00Z",
            plannerName: "John Doe",
            status: "processing",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Date", "Store", "Brand", "SKU", "Quantity", "Amount"],
            csvPreviewRows: [
              { Date: "2024-01-05", Store: "Shoppers Stop - Andheri", Brand: "Van Heusen", SKU: "VH001", Quantity: "35", Amount: "17500" }
            ],
            submissionCycleId: "3",
            submissionCycleName: "Monthly",
            isConfirmed: true,
            confirmedAt: "2024-01-05T16:00:00Z",
            notes: "Processing in progress"
          },
          
          // Peter England - Lifestyle International - Error with missing stores
          {
            id: "sub_7",
            brandId: "brand_3",
            brandName: "Peter England",
            partnerId: "2",
            partnerName: "Lifestyle International",
            storeIds: ["Lifestyle Store - Connaught Place"],
            storeNames: ["Lifestyle Store - Connaught Place"],
            fileName: "peter_england_lifestyle_2024_01_05.csv",
            fileSize: 123840,
            uploadedAt: "2024-01-05T13:20:00Z",
            plannerName: "John Doe",
            status: "error",
            validationErrors: [
              {
                type: "missing_store",
                message: "Missing data for stores: Lifestyle Store - Bandra",
                details: "Expected stores: Lifestyle Store - Connaught Place, Lifestyle Store - Bandra"
              }
            ],
            missingStores: ["Lifestyle Store - Bandra"],
            csvHeaders: ["Transaction Date", "Store ID", "Store Name", "Brand Code", "Product Code", "Units", "Net Sales", "Gross Sales"],
            csvPreviewRows: [
              { "Transaction Date": "2024-01-05", "Store ID": "LIFE001", "Store Name": "Lifestyle Store - Connaught Place", "Brand Code": "BR003", "Product Code": "PE001", "Units": "28", "Net Sales": "14000", "Gross Sales": "16800" }
            ],
            submissionCycleId: "2",
            submissionCycleName: "Daily",
            isConfirmed: false,
            notes: "Missing data for Bandra store"
          },
          
          // Peter England - Shoppers Stop - Historical completed data
          {
            id: "sub_8",
            brandId: "brand_3",
            brandName: "Peter England",
            partnerId: "3",
            partnerName: "Shoppers Stop",
            storeIds: ["Shoppers Stop - Andheri", "Shoppers Stop - Gurgaon", "Shoppers Stop - Bangalore"],
            storeNames: ["Shoppers Stop - Andheri", "Shoppers Stop - Gurgaon", "Shoppers Stop - Bangalore"],
            fileName: "peter_england_shoppers_2024_01_01.csv",
            fileSize: 389760,
            uploadedAt: "2024-01-01T12:00:00Z",
            plannerName: "John Doe",
            status: "completed",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Date", "Store", "Brand", "SKU", "Quantity", "Amount"],
            csvPreviewRows: [
              { Date: "2024-01-01", Store: "Shoppers Stop - Andheri", Brand: "Peter England", SKU: "PE001", Quantity: "42", Amount: "21000" }
            ],
            submissionCycleId: "3",
            submissionCycleName: "Monthly",
            isConfirmed: true,
            confirmedAt: "2024-01-01T13:00:00Z",
            notes: "Monthly cycle data completed"
          },
          
          // Additional recent uploads for different scenarios
          {
            id: "sub_9",
            brandId: "brand_1",
            brandName: "Allen Solly",
            partnerId: "1",
            partnerName: "Central Retail Corporation",
            storeIds: ["Central Mall - Phoenix"],
            storeNames: ["Central Mall - Phoenix"],
            fileName: "allen_solly_central_phoenix_2024_01_04.csv",
            fileSize: 198720,
            uploadedAt: "2024-01-04T11:15:00Z",
            plannerName: "John Doe",
            status: "completed",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Date", "Store", "Brand", "SKU", "Quantity", "Amount"],
            csvPreviewRows: [
              { Date: "2024-01-04", Store: "Central Mall - Phoenix", Brand: "Allen Solly", SKU: "AS001", Quantity: "20", Amount: "10000" }
            ],
            submissionCycleId: "1",
            submissionCycleName: "Weekly",
            isConfirmed: true,
            confirmedAt: "2024-01-04T12:00:00Z",
            notes: "Previous day data"
          },
          
          {
            id: "sub_10",
            brandId: "brand_2",
            brandName: "Van Heusen",
            partnerId: "3",
            partnerName: "Shoppers Stop",
            storeIds: ["Shoppers Stop - Andheri"],
            storeNames: ["Shoppers Stop - Andheri"],
            fileName: "van_heusen_shoppers_andheri_2024_01_05.csv",
            fileSize: 156240,
            uploadedAt: "2024-01-05T14:30:00Z",
            plannerName: "John Doe",
            status: "validated",
            validationErrors: [],
            missingStores: [],
            csvHeaders: ["Date", "Store", "Brand", "SKU", "Quantity", "Amount"],
            csvPreviewRows: [
              { Date: "2024-01-05", Store: "Shoppers Stop - Andheri", Brand: "Van Heusen", SKU: "VH002", Quantity: "18", Amount: "9000" }
            ],
            submissionCycleId: "3",
            submissionCycleName: "Monthly",
            isConfirmed: false,
            notes: "Individual store upload"
          }
        ]
        setSubmissions(mockSubmissions)
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(mockSubmissions))
      }
    } catch (error) {
      console.error('Error loading submissions:', error)
    }
  }, [])

  // Save submissions to localStorage
  const saveSubmissions = (newSubmissions: UploadSubmission[]) => {
    setSubmissions(newSubmissions)
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSubmissions))
  }

  // Get brands assigned to current planner (filter by planner name)
  const plannerBrands = useMemo(() => {
    return brands.filter(brand => 
      brand.status === 'Active' && 
      brand.plannerName && 
      brand.plannerName.toLowerCase().includes(plannerName.toLowerCase())
    )
  }, [brands, plannerName])


  // Generate monthly options for the last 6 months
  const generateMonthlyOptions = useMemo(() => {
    const months = []
    const currentDate = new Date()
    
    for (let i = 0; i < 6; i++) {
      const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthName = monthDate.toLocaleString('default', { month: 'long' })
      const year = monthDate.getFullYear()
      
      months.push({
        id: `month_${year}_${monthDate.getMonth() + 1}`,
        month: monthName,
        year
      })
    }
    
    return months
  }, [])

  // Get current brand data
  const currentBrandData = useMemo(() => 
    plannerBrands.find(b => b.id === selectedBrand), 
    [plannerBrands, selectedBrand]
  )

  // Filtered brands based on month filter
  const filteredBrands = useMemo(() => {
    return plannerBrands.filter(brand => {
      // Check if brand has submissions that match month filter
      const brandSubmissions = submissions.filter(s => s.brandId === brand.id)
      const matchesMonth = selectedMonth === 'all' || (() => {
        const selectedMonthData = generateMonthlyOptions.find(m => m.id === selectedMonth)
        if (!selectedMonthData) return true
        
        const monthNumber = new Date(selectedMonthData.month + ' 1, ' + selectedMonthData.year).getMonth()
        const monthStart = new Date(selectedMonthData.year, monthNumber, 1)
        const monthEnd = new Date(selectedMonthData.year, monthNumber + 1, 0, 23, 59, 59)
        
        return brandSubmissions.some(submission => {
          const uploadDate = new Date(submission.uploadedAt)
          return uploadDate >= monthStart && uploadDate <= monthEnd
        })
      })()
      
      return matchesMonth
    })
  }, [plannerBrands, selectedMonth, generateMonthlyOptions, submissions])

  // Get current partner data
  const currentPartnerData = useMemo(() => 
    partners.find(p => p.id.toString() === selectedPartner), 
    [partners, selectedPartner]
  )

  // Enhanced validation functions
  const validateCSVData = (file: File, expectedStores: string[]): Promise<{ errors: ValidationError[], missingStores: string[] }> => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const errors: ValidationError[] = []
        const missingStores: string[] = []
        
        try {
          const lines = text.split('\n').filter(line => line.trim())
          if (lines.length < 2) {
            errors.push({ type: 'format_error', message: 'File must contain at least a header row and one data row' })
            resolve({ errors, missingStores })
            return
          }
          
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
          const requiredColumns = ['date', 'store', 'brand', 'sku', 'quantity', 'amount']
          
          // Check for missing columns
          const missingColumns = requiredColumns.filter(col => !headers.includes(col))
          if (missingColumns.length > 0) {
            errors.push({
              type: 'missing_column',
              message: `Missing required columns: ${missingColumns.join(', ')}`,
              details: `Required columns: ${requiredColumns.join(', ')}`
            })
          }
          
          // Validate data rows
          const dataStores = new Set<string>()
          const duplicateRows = new Set<string>()
          const invalidDataRows: number[] = []
          
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim())
            const rowKey = `${values[1]}-${values[2]}-${values[3]}` // store-brand-sku
            
            // Check for duplicate rows
            if (duplicateRows.has(rowKey)) {
              errors.push({
                type: 'duplicate_data',
                message: `Duplicate data found in row ${i + 1}`,
                details: `Store: ${values[1]}, Brand: ${values[2]}, SKU: ${values[3]}`,
                row: i + 1
              })
            } else {
              duplicateRows.add(rowKey)
            }
            
            // Validate required fields
            if (values.length < requiredColumns.length) {
              errors.push({
                type: 'invalid_data',
                message: `Incomplete data in row ${i + 1}`,
                details: `Expected ${requiredColumns.length} columns, found ${values.length}`,
                row: i + 1
              })
              invalidDataRows.push(i + 1)
            }
            
            // Validate date format
            if (values[0] && !isValidDate(values[0])) {
              errors.push({
                type: 'invalid_data',
                message: `Invalid date format in row ${i + 1}`,
                details: `Date: ${values[0]}. Expected format: YYYY-MM-DD or DD/MM/YYYY`,
                row: i + 1,
                column: 'date'
              })
            }
            
            // Validate numeric fields
            if (values[4] && isNaN(Number(values[4]))) {
              errors.push({
                type: 'invalid_data',
                message: `Invalid quantity in row ${i + 1}`,
                details: `Quantity must be a number, found: ${values[4]}`,
                row: i + 1,
                column: 'quantity'
              })
            }
            
            if (values[5] && isNaN(Number(values[5]))) {
              errors.push({
                type: 'invalid_data',
                message: `Invalid amount in row ${i + 1}`,
                details: `Amount must be a number, found: ${values[5]}`,
                row: i + 1,
                column: 'amount'
              })
            }
            
            // Collect store names
            if (values.length > 1 && values[1]) {
              dataStores.add(values[1])
            }
          }
          
          // Check for missing stores
          expectedStores.forEach(store => {
            if (!dataStores.has(store)) {
              missingStores.push(store)
            }
          })
          
          if (missingStores.length > 0) {
            errors.push({
              type: 'missing_store',
              message: `Missing data for stores: ${missingStores.join(', ')}`,
              details: `Expected stores: ${expectedStores.join(', ')}`
            })
          }
          
          // Check for extra stores not in expected list
          const extraStores = Array.from(dataStores).filter(store => !expectedStores.includes(store))
          if (extraStores.length > 0) {
            errors.push({
              type: 'invalid_data',
              message: `Unexpected stores found: ${extraStores.join(', ')}`,
              details: `Expected stores: ${expectedStores.join(', ')}`
            })
          }
          
        } catch (error) {
          errors.push({ type: 'format_error', message: 'Invalid CSV format' })
        }
        
        resolve({ errors, missingStores })
      }
      reader.readAsText(file)
    })
  }

  // Helper function to validate date format
  const isValidDate = (dateString: string): boolean => {
    const formats = [
      /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
      /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY
      /^\d{1,2}\/\d{1,2}\/\d{4}$/ // D/M/YYYY or DD/MM/YYYY
    ]
    
    return formats.some(format => format.test(dateString)) && !isNaN(Date.parse(dateString))
  }

  // Calculate next due date based on frequency
  const calculateNextDueDate = (frequency: SubmissionFrequency, lastSubmission?: string): string => {
    const now = new Date()
    const lastDate = lastSubmission ? new Date(lastSubmission) : now
    
    switch (frequency) {
      case 'Daily':
        return new Date(lastDate.getTime() + 24 * 60 * 60 * 1000).toISOString()
      case 'Weekly':
        return new Date(lastDate.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
      case 'Monthly':
        const nextMonth = new Date(lastDate)
        nextMonth.setMonth(nextMonth.getMonth() + 1)
        return nextMonth.toISOString()
      case 'Quarterly':
        const nextQuarter = new Date(lastDate)
        nextQuarter.setMonth(nextQuarter.getMonth() + 3)
        return nextQuarter.toISOString()
      default:
        return now.toISOString()
    }
  }

  // Check if submission is on time based on frequency
  const isSubmissionOnTime = (frequency: SubmissionFrequency, lastSubmission?: string): boolean => {
    if (!lastSubmission) return false
    
    const now = new Date()
    const nextDue = new Date(calculateNextDueDate(frequency, lastSubmission))
    
    return now <= nextDue
  }

  // Enhanced upload handler with better validation
  const handleUpload = async (file: File) => {
    if (!selectedBrand || !currentBrandData) return

    // Get expected stores based on upload level
    const expectedStores = selectedStore 
      ? [selectedStore] 
      : currentPartnerData?.stores
          .filter(store => 
            brandMappings.some(mapping => 
              mapping.brandId === currentBrandData.brandId && 
              mapping.sisPartnerName === currentPartnerData.partnerName &&
              mapping.storeName === store.name &&
              mapping.status === 'Active'
            )
          )
          .map(store => store.name) || []

    // Check if this is an on-time submission
    const lastSubmission = submissions
      .filter(s => s.brandId === selectedBrand && s.partnerId === selectedPartner)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0]
    
    const isOnTime = isSubmissionOnTime(
      currentPartnerData?.submissionFrequency || 'Weekly',
      lastSubmission?.uploadedAt
    )

    const submission: UploadSubmission = {
      id: `sub_${Date.now()}`,
      brandId: selectedBrand,
      brandName: currentBrandData.brandName,
      partnerId: selectedPartner || '',
      partnerName: currentPartnerData?.partnerName || '',
      storeIds: expectedStores,
      storeNames: expectedStores,
      fileName: file.name,
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
      plannerName,
      status: 'validating',
      validationErrors: [],
      missingStores: [],
      csvHeaders: [],
      csvPreviewRows: [],
      submissionCycleId: currentPartnerData?.id.toString() || '',
      submissionCycleName: currentPartnerData?.submissionFrequency || '',
      isConfirmed: false,
      notes: isOnTime ? 'On-time submission' : 'Late submission'
    }

    // Add to submissions
    const newSubmissions = [submission, ...submissions]
    saveSubmissions(newSubmissions)

    // Enhanced validation
    const validation = await validateCSVData(file, expectedStores)
    
    // Update submission with validation results
    const updatedSubmission: UploadSubmission = {
      ...submission,
      status: validation.errors.length > 0 ? 'error' : 'validated',
      validationErrors: validation.errors,
      missingStores: validation.missingStores
    }
    
    const finalSubmissions = newSubmissions.map(s => s.id === submission.id ? updatedSubmission : s)
    saveSubmissions(finalSubmissions)
    
    setCurrentSubmission(updatedSubmission)
    setShowValidationDialog(true)
  }

  // Confirm submission
  const handleConfirmSubmission = (submissionId: string) => {
    const updatedSubmissions = submissions.map(s => 
      s.id === submissionId 
        ? { ...s, isConfirmed: true, status: 'confirmed' as UploadStatus, confirmedAt: new Date().toISOString() }
        : s
    )
    saveSubmissions(updatedSubmissions)
  }

  // Delete submission (only if not confirmed)
  const handleDeleteSubmission = (submissionId: string) => {
    const submission = submissions.find(s => s.id === submissionId)
    if (submission && submission.isConfirmed) {
      alert('Cannot delete confirmed submissions. Please contact administrator.')
      return
    }
    
    const updatedSubmissions = submissions.filter(s => s.id !== submissionId)
    saveSubmissions(updatedSubmissions)
  }



  // Get status color
  const getStatusColor = (status: UploadStatus) => {
    switch (status) {
      case 'validated': return 'success'
      case 'error': return 'error'
      case 'confirmed': return 'info'
      case 'processing': return 'warning'
      case 'completed': return 'success'
      default: return 'default'
    }
  }

  // Get status icon
  const getStatusIcon = (status: UploadStatus) => {
    switch (status) {
      case 'validated': return <CheckCircleIcon />
      case 'error': return <ErrorIcon />
      case 'confirmed': return <CheckIcon />
      case 'processing': return <RefreshIcon />
      case 'completed': return <CheckCircleIcon />
      default: return <InfoIcon />
    }
  }

  // Generate template data based on data format
  const generateTemplateData = (dataFormat: string): string => {
    const baseHeaders = ['Date', 'Store', 'Brand', 'SKU', 'Quantity', 'Amount']
    const sampleData = ['2024-01-01', 'Sample Store', 'Sample Brand', 'SKU001', '10', '1000']
    
    switch (dataFormat) {
      case 'Standard v1':
        return [baseHeaders.join(','), sampleData.join(',')].join('\n')
      case 'Central Format v2':
        const centralHeaders = ['Date', 'Store Code', 'Store Name', 'Brand', 'SKU', 'Qty', 'Value', 'MRP', 'Discount']
        const centralData = ['2024-01-01', 'SS001', 'Sample Store', 'Sample Brand', 'SKU001', '10', '1000', '1200', '200']
        return [centralHeaders.join(','), centralData.join(',')].join('\n')
      case 'Lifestyle Format v1':
        const lifestyleHeaders = ['Transaction Date', 'Store ID', 'Store Name', 'Brand Code', 'Product Code', 'Units', 'Net Sales', 'Gross Sales']
        const lifestyleData = ['2024-01-01', 'LS001', 'Sample Store', 'BR001', 'SKU001', '10', '1000', '1200']
        return [lifestyleHeaders.join(','), lifestyleData.join(',')].join('\n')
      default:
        return [baseHeaders.join(','), sampleData.join(',')].join('\n')
    }
  }

  // Download template file
  const downloadTemplate = (data: string, format: string) => {
    const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${format.replace(/\s+/g, '_')}_template.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <PageLayout
      header={{
        title: "Sales Data Management",
        subtitle: "View and manage sales data for your assigned brands",
        action: (
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="month-filter-label">Filter by Month</InputLabel>
            <Select
              labelId="month-filter-label"
              label="Filter by Month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <MenuItem value="all">All Months</MenuItem>
              {generateMonthlyOptions.map((month) => (
                <MenuItem key={month.id} value={month.id}>
                  {month.month} {month.year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )
      }}
    >
      {/* Planner Info Card */}
      <StandardCard sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            <PersonIcon />
          </Avatar>
          <Box>
            <Typography variant="h6">Planner: {plannerName}</Typography>
            <Typography variant="body2" color="text.secondary">
              Assigned Brands: {plannerBrands.length}
            </Typography>
          </Box>
        </Box>
      </StandardCard>


      {/* All Brands with Partners and Stores */}
      {plannerBrands.length === 0 ? (
        <Alert severity="info">
          No brands assigned to you. Please contact your administrator.
        </Alert>
      ) : filteredBrands.length === 0 ? (
        <Alert severity="info">
          No brands match your current filters. Try adjusting your search criteria.
        </Alert>
      ) : (
        <Stack spacing={3}>
          {filteredBrands.map((brand) => {
                   // Get partners for this brand
                   const brandPartners = partners.filter(partner => 
                     brandMappings.some(mapping => 
                       mapping.brandId === brand.brandId && 
                       mapping.sisPartnerName === partner.partnerName &&
                       mapping.status === 'Active'
                     )
                   )

                   return (
                     <Card key={brand.id} sx={{ border: 1, borderColor: 'divider' }}>
                       <CardHeader
                         avatar={<BrandIcon color="primary" />}
                         title={brand.brandName}
                         subheader={`ID: ${brand.brandId} • Company: ${brand.companyCode}`}
                         action={
                           <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                             {(() => {
                               // Calculate overall data status for this brand
                               const allBrandStores = partners.flatMap(partner => 
                                 partner.stores.filter(store => 
                                   brandMappings.some(mapping => 
                                     mapping.brandId === brand.brandId && 
                                     mapping.sisPartnerName === partner.partnerName &&
                                     mapping.storeName === store.name &&
                                     mapping.status === 'Active'
                                   )
                                 )
                               )
                               
                               const storesWithData = allBrandStores.filter(store => {
                                 const storeSubmissions = submissions.filter(s => 
                                   s.brandId === brand.id && 
                                   s.storeNames.includes(store.name)
                                 )
                                 return storeSubmissions.length > 0
                               })
                               
                               const storesWithoutData = allBrandStores.length - storesWithData.length
                               
                               return (
                                 <>
                                   <Chip 
                                     icon={<CheckCircleIcon />}
                                     label={`${storesWithData.length}/${allBrandStores.length} stores`}
                                     color={storesWithData.length === allBrandStores.length ? "success" : "info"}
                                     size="small"
                                   />
                                   {storesWithoutData > 0 && (
                                     <Chip 
                                       icon={<ErrorIcon />}
                                       label={`${storesWithoutData} pending`}
                                       color="warning"
                                       size="small"
                                     />
                                   )}
                                   <Chip 
                                     label={brand.status} 
                                     color={brand.status === 'Active' ? 'success' : 'default'}
                                     size="small"
                                   />
                                 </>
                               )
                             })()}
                           </Box>
                         }
                       />
            <CardContent>
              <Stack spacing={2}>
                           {brandPartners.map((partner) => {
                             // Get stores for this brand and partner
                             const partnerStores = partner.stores.filter(store => 
                               brandMappings.some(mapping => 
                                 mapping.brandId === brand.brandId && 
                                 mapping.sisPartnerName === partner.partnerName &&
                                 mapping.storeName === store.name &&
                                 mapping.status === 'Active'
                               )
                             )


                             return (
                               <Accordion
                                 key={partner.id}
                                 expanded={expandedPartner === `${brand.id}-${partner.id}`}
                                 onChange={() => setExpandedPartner(expandedPartner === `${brand.id}-${partner.id}` ? false : `${brand.id}-${partner.id}`)}
                                 sx={{ border: 1, borderColor: 'divider' }}
                               >
                                 <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                   <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                     <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                                       <BusinessIcon />
                                     </Avatar>
                                     <Box sx={{ flex: 1 }}>
                                       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                         <Typography variant="h6">{partner.partnerName}</Typography>
                                         <Tooltip title={`Download ${partner.dataFormat} template`}>
                                           <IconButton 
                                             size="small"
                                             onClick={(e) => {
                                               e.stopPropagation()
                                               // Generate and download template based on data format
                                               const templateData = generateTemplateData(partner.dataFormat)
                                               downloadTemplate(templateData, partner.dataFormat)
                                             }}
                                           >
                                             <DownloadIcon />
                                           </IconButton>
                                         </Tooltip>
                                       </Box>
                                       <Typography variant="body2" color="text.secondary">
                                         {partnerStores.length} stores • {partner.submissionFrequency} cycle • {partner.dataFormat}
                                       </Typography>
                                       {/* Data status breakdown */}
                                       <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                                         {(() => {
                                           const storesWithData = partnerStores.filter(store => {
                                             const storeSubmissions = submissions.filter(s => 
                                               s.brandId === brand.id && 
                                               s.partnerId === partner.id.toString() &&
                                               s.storeNames.includes(store.name)
                                             )
                                             return storeSubmissions.length > 0
                                           })
                                           const storesWithoutData = partnerStores.length - storesWithData.length
                                           
                                           return (
                                             <>
                                               <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                 <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />
                                                 <Typography variant="caption" color="success.main" fontWeight="medium">
                                                   {storesWithData.length} with data
                                                 </Typography>
                                               </Box>
                                               <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                 <ErrorIcon sx={{ fontSize: 14, color: 'warning.main' }} />
                                                 <Typography variant="caption" color="warning.main" fontWeight="medium">
                                                   {storesWithoutData} pending
                                                 </Typography>
                                               </Box>
                                             </>
                                           )
                                         })()}
                                       </Box>
                                       {/* Cycle and submission dates */}
                                       <Box sx={{ display: 'flex', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                                         {partner.cycleStartDate && partner.cycleEndDate && (
                                           <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                             <CalendarIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                             <Typography variant="caption" color="text.secondary">
                                               Cycle: {new Date(partner.cycleStartDate).toLocaleDateString()} - {new Date(partner.cycleEndDate).toLocaleDateString()}
                                             </Typography>
                                           </Box>
                                         )}
                                         {partner.lastSubmissionDate && (
                                           <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                             <ScheduleIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                             <Typography variant="caption" color="text.secondary">
                                               Last: {new Date(partner.lastSubmissionDate).toLocaleDateString()}
                                             </Typography>
                                           </Box>
                                         )}
                                         {(() => {
                                           // Calculate next due date for this partner
                                           const lastSubmission = submissions
                                             .filter(s => s.partnerId === partner.id.toString())
                                             .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0]
                                           
                                           const nextDue = calculateNextDueDate(
                                             partner.submissionFrequency,
                                             lastSubmission?.uploadedAt
                                           )
                                           
                                           const isOverdue = new Date() > new Date(nextDue)
                                           
                                           return (
                                             <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                               <ScheduleIcon sx={{ 
                                                 fontSize: 14, 
                                                 color: isOverdue ? 'error.main' : 'warning.main' 
                                               }} />
                                               <Typography 
                                                 variant="caption" 
                                                 color={isOverdue ? 'error.main' : 'warning.main'}
                                                 sx={{ fontWeight: isOverdue ? 'bold' : 'normal' }}
                                               >
                                                 Next Due: {new Date(nextDue).toLocaleDateString()}
                                               </Typography>
                                             </Box>
                                           )
                                         })()}
                                       </Box>
                                     </Box>
                                     <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                       {(() => {
                                         const storesWithData = partnerStores.filter(store => {
                                           const storeSubmissions = submissions.filter(s => 
                                             s.brandId === brand.id && 
                                             s.partnerId === partner.id.toString() &&
                                             s.storeNames.includes(store.name)
                                           )
                                           return storeSubmissions.length > 0
                                         })
                                         const storesWithoutData = partnerStores.length - storesWithData.length
                                         
                                         return (
                                           <>
                                             <Chip 
                                               icon={<CheckCircleIcon />}
                                               label={`${storesWithData.length}/${partnerStores.length} stores`}
                                               color={storesWithData.length === partnerStores.length ? "success" : "info"}
                                               size="small"
                                             />
                                             {storesWithoutData > 0 && (
                                               <Chip 
                                                 icon={<ErrorIcon />}
                                                 label={`${storesWithoutData} pending`}
                                                 color="warning"
                                                 size="small"
                                               />
                                             )}
                                             <Chip 
                                               label={partner.contact}
                                               color="default"
                                               size="small"
                                             />
                                           </>
                                         )
                                       })()}
                                     </Box>
                                   </Box>
                                 </AccordionSummary>
                                 <AccordionDetails>
                                   <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                     <Typography variant="subtitle2">
                                       <StoreIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                       Mapped Stores ({partnerStores.length})
                                     </Typography>
                                     <Button
                                       size="small"
                                       variant="contained"
                                       startIcon={<UploadIcon />}
                                       onClick={() => {
                                         setSelectedBrand(brand.id)
                                         setSelectedPartner(partner.id.toString())
                                         setSelectedStore('')
                                         setShowUploadDialog(true)
                                       }}
                                     >
                                       Upload All Stores
                                     </Button>
                                   </Box>
                                   <TableContainer component={Paper} variant="outlined">
                                     <Table size="small">
                                       <TableHead>
                                         <TableRow>
                                           <TableCell>Store Name</TableCell>
                                           <TableCell>Location</TableCell>
                                           <TableCell>SAP Code</TableCell>
                                           <TableCell>Contact</TableCell>
                                           <TableCell>Status</TableCell>
                                           <TableCell>Actions</TableCell>
                                         </TableRow>
                                       </TableHead>
                                       <TableBody>
                                         {partnerStores.map((store, index) => {
                                           // Get submission status for this store
                                           const storeSubmissions = submissions.filter(s => 
                                             s.brandId === brand.id && 
                                             s.partnerId === partner.id.toString() &&
                                             s.storeNames.includes(store.name)
                                           )
                                           
                                           const latestSubmission = storeSubmissions.sort((a, b) => 
                                             new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
                                           )[0]

                                           return (
                                             <TableRow 
                                               key={index}
                                               hover
                                               sx={{ 
                                                 cursor: 'pointer',
                                                 '&:hover': { bgcolor: 'action.hover' }
                                               }}
                                               onClick={() => {
                                                 setSelectedBrand(brand.id)
                                                 setSelectedPartner(partner.id.toString())
                                                 setSelectedStore(store.name)
                                                 setShowUploadDialog(true)
                                               }}
                                             >
                                               <TableCell>
                                                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                   <StoreIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                                   <Typography variant="body2" fontWeight="medium">
                                                     {store.name}
                                                   </Typography>
                                                 </Box>
                                               </TableCell>
                                               <TableCell>
                                                 <Box>
                                                   <Typography variant="body2">
                                                     {store.city} • {store.location}
                                                   </Typography>
                      </Box>
                                               </TableCell>
                                               <TableCell>
                                                 <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                                   {store.sapCustomerCode}
                                                 </Typography>
                                               </TableCell>
                                               <TableCell>
                                                 <Box>
                                                   {store.mobile && (
                                                     <Typography variant="caption" display="block">
                                                       <PhoneIcon sx={{ fontSize: 12, mr: 0.5 }} />
                                                       {store.mobile}
                                                     </Typography>
                                                   )}
                                                   {store.email && (
                                                     <Typography variant="caption" display="block">
                                                       <EmailIcon sx={{ fontSize: 12, mr: 0.5 }} />
                                                       {store.email}
                                                     </Typography>
                                                   )}
                                                 </Box>
                                               </TableCell>
                                               <TableCell>
                                                 <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                   <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                     {latestSubmission ? (
                                                       <>
                                                         <Chip
                                                           icon={getStatusIcon(latestSubmission.status)}
                                                           label={latestSubmission.status}
                                                           color={getStatusColor(latestSubmission.status) as any}
                                                           size="small"
                                                         />
                                                         {latestSubmission.validationErrors.length > 0 && (
                                                           <Chip
                                                             icon={<ErrorIcon />}
                                                             label={`${latestSubmission.validationErrors.length} errors`}
                                                             color="error"
                                                             size="small"
                                                           />
                                                         )}
                                                         {latestSubmission.missingStores.length > 0 && (
                                                           <Chip
                                                             icon={<WarningIcon />}
                                                             label={`${latestSubmission.missingStores.length} missing`}
                                                             color="warning"
                                                             size="small"
                                                           />
                                                         )}
                                                       </>
                                                     ) : (
                                                       <Chip
                                                         icon={<ErrorIcon />}
                                                         label="No data received"
                                                         color="error"
                                                         size="small"
                                                         sx={{ fontWeight: 'bold' }}
                                                       />
                                                     )}
                                                   </Box>
                                                   {(() => {
                                                     // Check if this store is overdue for submission
                                                     const lastSubmission = submissions
                                                       .filter(s => 
                                                         s.brandId === brand.id && 
                                                         s.partnerId === partner.id.toString() &&
                                                         s.storeNames.includes(store.name)
                                                       )
                                                       .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0]
                                                     
                                                     const nextDue = calculateNextDueDate(
                                                       partner.submissionFrequency,
                                                       lastSubmission?.uploadedAt
                                                     )
                                                     
                                                     const isOverdue = new Date() > new Date(nextDue)
                                                     const daysUntilDue = Math.ceil((new Date(nextDue).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                                                     
                                                     if (isOverdue) {
                                                       return (
                                                         <Chip
                                                           icon={<ErrorIcon />}
                                                           label={`Overdue by ${Math.abs(daysUntilDue)} days`}
                                                           color="error"
                                                           size="small"
                                                           sx={{ fontWeight: 'bold' }}
                                                         />
                                                       )
                                                     } else if (daysUntilDue <= 2) {
                                                       return (
                                                         <Chip
                                                           icon={<WarningIcon />}
                                                           label={`Due in ${daysUntilDue} days`}
                                                           color="warning"
                                                           size="small"
                                                         />
                                                       )
                                                     } else {
                                                       return (
                                                         <Typography variant="caption" color="text.secondary">
                                                           Next due: {new Date(nextDue).toLocaleDateString()}
                                                         </Typography>
                                                       )
                                                     }
                                                   })()}
                                                 </Box>
                                               </TableCell>
                                               <TableCell>
                                                 <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                   <Tooltip title="Upload Data">
                                                     <IconButton 
                                                       size="small"
                                                       onClick={(e) => {
                                                         e.stopPropagation()
                                                         setSelectedBrand(brand.id)
                                                         setSelectedPartner(partner.id.toString())
                                                         setSelectedStore(store.name)
                                                         setShowUploadDialog(true)
                                                       }}
                                                     >
                                                       <UploadIcon />
                                                     </IconButton>
                                                   </Tooltip>
                                                   {latestSubmission && (
                                                     <Tooltip title="View Details">
                                                       <IconButton 
                                                         size="small"
                                                         onClick={(e) => {
                                                           e.stopPropagation()
                                                           setCurrentSubmission(latestSubmission)
                                                           setShowValidationDialog(true)
                                                         }}
                                                       >
                                                         <VisibilityIcon />
                                                       </IconButton>
                                                     </Tooltip>
                                                   )}
                  </Box>
                                               </TableCell>
                                             </TableRow>
                                           )
                                         })}
                                       </TableBody>
                                     </Table>
                                   </TableContainer>
                                 </AccordionDetails>
                               </Accordion>
                             )
                           })}
              </Stack>
            </CardContent>
          </Card>
                   )
                 })}
               </Stack>
             )}


             {/* Enhanced Upload Dialog */}
             <Dialog open={showUploadDialog} onClose={() => setShowUploadDialog(false)} maxWidth="lg" fullWidth>
               <DialogTitle>
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <UploadIcon color="primary" />
                   Upload Sales Data
                 </Box>
               </DialogTitle>
               <DialogContent>
                 <Stack spacing={3} sx={{ mt: 2 }}>
                   {/* Upload Configuration */}
                   <Card variant="outlined">
                     <CardContent>
                       <Typography variant="h6" gutterBottom>
                         Upload Configuration
                       </Typography>
                       <Grid container spacing={2}>
                         <Grid item xs={12} md={6}>
                           <TextField
                             fullWidth
                             label="Brand"
                             value={currentBrandData?.brandName || ''}
                             InputProps={{ readOnly: true }}
                           />
                         </Grid>
                         <Grid item xs={12} md={6}>
                           <TextField
                             fullWidth
                             label="Partner"
                             value={currentPartnerData?.partnerName || ''}
                             InputProps={{ readOnly: true }}
                           />
                         </Grid>
                         <Grid item xs={12} md={6}>
                           <TextField
                             fullWidth
                             label="Upload Level"
                             value={selectedStore ? 'Store Level' : 'Partner Level'}
                             InputProps={{ readOnly: true }}
                           />
                         </Grid>
                         <Grid item xs={12} md={6}>
                           <TextField
                             fullWidth
                             label="Target Stores"
                             value={selectedStore ? selectedStore : `${(() => {
                               if (!currentBrandData || !currentPartnerData) return '0 stores'
                               const mappedStores = currentPartnerData.stores.filter(store => 
                                 brandMappings.some(mapping => 
                                   mapping.brandId === currentBrandData.brandId && 
                                   mapping.sisPartnerName === currentPartnerData.partnerName &&
                                   mapping.storeName === store.name &&
                                   mapping.status === 'Active'
                                 )
                               )
                               return `${mappedStores.length} stores`
                             })()}`}
                             InputProps={{ readOnly: true }}
                           />
                         </Grid>
        </Grid>
                     </CardContent>
                   </Card>

                   {/* File Upload Area */}
                   <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                         File Upload
                       </Typography>
                       {!selectedStore && (
                         <Alert severity="info" sx={{ mb: 2 }}>
                           <Typography variant="body2">
                             <strong>Partner Level Upload:</strong> Your file should contain data for all stores mapped to this partner. 
                             Each row should specify the store name, and data for all expected stores must be included.
              </Typography>
                         </Alert>
                       )}
                       <Box
                         sx={{
                           border: '2px dashed',
                           borderColor: 'primary.main',
                           borderRadius: 2,
                           p: 4,
                           textAlign: 'center',
                           bgcolor: 'primary.light',
                           opacity: 0.1,
                           '&:hover': {
                             opacity: 0.2,
                             cursor: 'pointer'
                           }
                         }}
                       >
                         <Button 
                           variant="contained" 
                           component="label" 
                           startIcon={<UploadIcon />}
                           size="large"
                           sx={{ mb: 2 }}
                         >
                           Choose File
                           <input
                             hidden
                             type="file"
                             accept=".csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                             onChange={(e) => {
                               const file = e.target.files?.[0]
                               if (file) {
                                 handleUpload(file)
                                 setShowUploadDialog(false)
                               }
                             }}
                           />
                         </Button>
                         <Typography variant="body2" color="text.secondary">
                           Supported formats: CSV, Excel (.xlsx, .xls)
                         </Typography>
                         <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                           Maximum file size: 10MB
                         </Typography>
                  </Box>
                     </CardContent>
                   </Card>

                   {/* Validation Rules */}
                   <Card variant="outlined">
                     <CardContent>
                       <Typography variant="h6" gutterBottom>
                         Validation Rules
                       </Typography>
                       <List dense>
                         <ListItem>
                           <ListItemIcon>
                             <CheckCircleIcon color="success" />
                           </ListItemIcon>
                           <ListItemText 
                             primary="Required Columns" 
                             secondary="Date, Store, Brand, SKU, Quantity, Amount"
                           />
                         </ListItem>
                         <ListItem>
                           <ListItemIcon>
                             <CheckCircleIcon color="success" />
                           </ListItemIcon>
                           <ListItemText 
                             primary="Date Format" 
                             secondary="YYYY-MM-DD or DD/MM/YYYY"
                           />
                         </ListItem>
                         <ListItem>
                           <ListItemIcon>
                             <CheckCircleIcon color="success" />
                           </ListItemIcon>
                           <ListItemText 
                             primary="Numeric Fields" 
                             secondary="Quantity and Amount must be valid numbers"
                           />
                         </ListItem>
                         <ListItem>
                           <ListItemIcon>
                             <CheckCircleIcon color="success" />
                           </ListItemIcon>
                           <ListItemText 
                             primary="Store Validation" 
                             secondary={`Must include data for: ${selectedStore || (() => {
                               if (!currentBrandData || !currentPartnerData) return 'All mapped stores'
                               const mappedStores = currentPartnerData.stores.filter(store => 
                                 brandMappings.some(mapping => 
                                   mapping.brandId === currentBrandData.brandId && 
                                   mapping.sisPartnerName === currentPartnerData.partnerName &&
                                   mapping.storeName === store.name &&
                                   mapping.status === 'Active'
                                 )
                               )
                               return mappedStores.map(s => s.name).join(', ')
                             })()}`}
                           />
                         </ListItem>
                         <ListItem>
                           <ListItemIcon>
                             <CheckCircleIcon color="success" />
                           </ListItemIcon>
                           <ListItemText 
                             primary="Duplicate Check" 
                             secondary="No duplicate Store-Brand-SKU combinations allowed"
                           />
                         </ListItem>
                       </List>
            </CardContent>
          </Card>
                 </Stack>
               </DialogContent>
               <DialogActions>
                 <Button onClick={() => setShowUploadDialog(false)}>Cancel</Button>
               </DialogActions>
             </Dialog>

             {/* Enhanced Validation Results Dialog */}
             <Dialog open={showValidationDialog} onClose={() => setShowValidationDialog(false)} maxWidth="lg" fullWidth>
               <DialogTitle>
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   {currentSubmission?.status === 'validated' ? (
                     <CheckCircleIcon color="success" />
                   ) : (
                     <ErrorIcon color="error" />
                   )}
                   Upload Validation Results
                 </Box>
               </DialogTitle>
               <DialogContent>
                 {currentSubmission && (
                   <Stack spacing={3} sx={{ mt: 2 }}>
                     {/* File Information */}
                     <Card variant="outlined">
                       <CardContent>
                         <Typography variant="h6" gutterBottom>
                           File Information
                         </Typography>
                         <Grid container spacing={2}>
                           <Grid item xs={12} md={6}>
                             <Typography variant="body2">
                               <strong>File Name:</strong> {currentSubmission.fileName}
                             </Typography>
                             <Typography variant="body2">
                               <strong>File Size:</strong> {(currentSubmission.fileSize / 1024).toFixed(1)} KB
                             </Typography>
                           </Grid>
                           <Grid item xs={12} md={6}>
                             <Typography variant="body2">
                               <strong>Uploaded:</strong> {new Date(currentSubmission.uploadedAt).toLocaleString()}
                             </Typography>
                             <Typography variant="body2">
                               <strong>Planner:</strong> {currentSubmission.plannerName}
                             </Typography>
        </Grid>
      </Grid>
                       </CardContent>
                     </Card>

                     {/* Validation Status */}
                     {currentSubmission.status === 'validated' ? (
                       <Alert severity="success" sx={{ mb: 2 }}>
                         <Typography variant="subtitle2">Validation Successful</Typography>
                         <Typography variant="body2">
                           Your file has been validated and is ready for confirmation. All data meets the required standards.
                         </Typography>
                       </Alert>
                     ) : (
                       <Alert severity="error" sx={{ mb: 2 }}>
                         <Typography variant="subtitle2">Validation Failed</Typography>
                         <Typography variant="body2">
                           Please fix the following issues and re-upload your file.
                         </Typography>
                       </Alert>
                     )}

                     {/* Validation Errors */}
                     {currentSubmission.validationErrors.length > 0 && (
                       <Card variant="outlined">
                         <CardContent>
                           <Typography variant="h6" gutterBottom color="error">
                             Validation Errors ({currentSubmission.validationErrors.length})
                           </Typography>
                           <List>
                             {currentSubmission.validationErrors.map((error, index) => (
                               <ListItem key={index} sx={{ alignItems: 'flex-start' }}>
                                 <ListItemIcon sx={{ mt: 0.5 }}>
                                   <ErrorIcon color="error" />
                                 </ListItemIcon>
                                 <ListItemText
                                   primary={
                                     <Box>
                                       <Typography variant="body2" fontWeight="medium">
                                         {error.message}
                                       </Typography>
                                       {error.details && (
                                         <Typography variant="caption" color="text.secondary" display="block">
                                           {error.details}
                                         </Typography>
                                       )}
                                       {error.row && (
                                         <Chip 
                                           label={`Row ${error.row}`} 
                                           size="small" 
                                           color="error" 
                                           sx={{ mt: 0.5 }}
                                         />
                                       )}
                                       {error.column && (
                                         <Chip 
                                           label={`Column: ${error.column}`} 
                                           size="small" 
                                           color="warning" 
                                           sx={{ mt: 0.5, ml: 0.5 }}
                                         />
                                       )}
                                     </Box>
                                   }
                                 />
                               </ListItem>
                             ))}
                           </List>
                         </CardContent>
                       </Card>
                     )}

                     {/* Missing Stores */}
                     {currentSubmission.missingStores.length > 0 && (
                       <Card variant="outlined">
                         <CardContent>
                           <Typography variant="h6" gutterBottom color="warning.main">
                             Missing Store Data ({currentSubmission.missingStores.length})
                           </Typography>
                           <Typography variant="body2" color="text.secondary" gutterBottom>
                             The following stores are expected but missing from your data:
                           </Typography>
                           <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                             {currentSubmission.missingStores.map((store, index) => (
                               <Chip 
                                 key={index}
                                 label={store} 
                                 color="warning" 
                                 variant="outlined"
                               />
                             ))}
                           </Box>
                         </CardContent>
                       </Card>
                     )}

                     {/* Action Buttons for Re-upload/Delete */}
                     {!currentSubmission.isConfirmed && (
                       <Card variant="outlined">
                         <CardContent>
                           <Typography variant="h6" gutterBottom>
                             Actions
                           </Typography>
                           <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                             <Button
                               variant="outlined"
                               startIcon={<UploadIcon />}
                               onClick={() => {
                                 setShowValidationDialog(false)
                                 setShowUploadDialog(true)
                               }}
                             >
                               Re-upload File
                             </Button>
                             <Button
                               variant="outlined"
                               color="error"
                               startIcon={<DeleteIcon />}
                               onClick={() => {
                                 handleDeleteSubmission(currentSubmission.id)
                                 setShowValidationDialog(false)
                               }}
                             >
                               Delete Upload
                             </Button>
                           </Box>
                         </CardContent>
                       </Card>
                     )}
                   </Stack>
                 )}
               </DialogContent>
               <DialogActions>
                 <Button onClick={() => setShowValidationDialog(false)}>Close</Button>
                 {currentSubmission?.status === 'validated' && !currentSubmission.isConfirmed && (
                   <Button 
                     variant="contained" 
                     startIcon={<CheckIcon />}
                     onClick={() => {
                       handleConfirmSubmission(currentSubmission.id)
                       setShowValidationDialog(false)
                     }}
                   >
                     Confirm Upload
                   </Button>
                 )}
               </DialogActions>
             </Dialog>
    </PageLayout>
  )
}

export default SalesData 