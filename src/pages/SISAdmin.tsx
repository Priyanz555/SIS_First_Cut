import React, { useState } from 'react'
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Tabs,
  Tab,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Snackbar,
  Divider,
  Collapse,
  FormHelperText,
} from '@mui/material'
import PageLayout from '../layouts/PageLayout'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  Inventory as InventoryIcon,
  Business as BusinessIcon,
  TableChart as TableChartIcon,
  UploadFile as UploadIcon,
  FileDownload as DownloadIcon,
  Clear as ClearIcon,
  KeyboardArrowDown as ArrowDownIcon,
  KeyboardArrowUp as ArrowUpIcon,
  Category as BrandingIcon,
  AccountTree as MappingIcon,
} from '@mui/icons-material'

// --- Types for SIS Partners (prototype) ---
interface StoreInfo {
  name: string
  city?: string
  location?: string
  sapCustomerCode?: string
  mobile?: string
  email?: string
}

type SubmissionFrequency = 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly'
type PartnerStatus = 'Active' | 'Inactive'

interface SISPartnerItem {
  id: number
  partnerName: string
  contact: string
  stores: StoreInfo[]
  dataFormat: string
  submissionFrequency: SubmissionFrequency
  status: PartnerStatus
  hasSalesDataFormat: boolean
}

// --- Types for Brand Management ---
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

// --- Types for Submission Formats ---
type DataType = 'Text' | 'Numeric' | 'Date' | 'Currency' | 'Percentage' | 'Boolean' | 'Email' | 'Phone'

interface FormatColumn {
  id: string
  columnName: string
  dataType: DataType
  isMandatory: boolean
  description?: string
  sampleValue?: string
  validationRules?: string
}

interface SubmissionFormat {
  id: string
  name: string
  description: string
  partnerId: number
  partnerName: string
  columns: FormatColumn[]
  createdAt: string
  isActive: boolean
}

// --- Types for Field Mapping (Final -> Incoming) ---
type FinalFieldKey = string

type SourceType = 'Partner File' | 'Item Master' | 'Brand Master' | 'Partner Master' | 'Partner Submission Format'

interface FieldMappingRow {
  id: string
  finalField: FinalFieldKey
  sourceType: SourceType
  sourceField: string
}

// FINAL_FIELDS will be defined after masterDataFormat

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

// Mock data for the prototype (SIS Partner with multiple stores)
const mockPartners: SISPartnerItem[] = [
  {
    id: 1,
    partnerName: 'Shoppers Stop',
    contact: '+91-98200-12345',
    dataFormat: 'Standard v1',
    submissionFrequency: 'Weekly',
    status: 'Active',
    hasSalesDataFormat: true,
    stores: [
      { name: 'Andheri West Store', city: 'Mumbai', location: 'Andheri West', sapCustomerCode: '2000456789', mobile: '+91-98200-12345', email: 'andheri@shoppersstop.com' },
      { name: 'Colaba Store', city: 'Mumbai', location: 'Colaba', sapCustomerCode: '2000456790', mobile: '+91-98200-12346', email: 'colaba@shoppersstop.com' },
      { name: 'Koramangala Store', city: 'Bangalore', location: 'Koramangala', sapCustomerCode: '2000456791', mobile: '+91-98200-12347', email: 'koramangala@shoppersstop.com' },
      { name: 'Rajouri Garden Store', city: 'Delhi', location: 'Rajouri Garden', sapCustomerCode: '2000132106', mobile: '+91-98200-12348', email: 'rajouri@shoppersstop.com' },
      { name: 'Model Town Store', city: 'Delhi', location: 'Model Town', sapCustomerCode: '2000132107', mobile: '+91-98200-12349', email: 'modeltown@shoppersstop.com' },
    ],
  },
  {
    id: 2,
    partnerName: 'Central',
    contact: '+91-98200-22345',
    dataFormat: 'Central Format v2',
    submissionFrequency: 'Monthly',
    status: 'Inactive',
    hasSalesDataFormat: false,
    stores: [
      { name: 'Central - Phoenix MarketCity', city: 'Mumbai', location: 'Phoenix MarketCity', sapCustomerCode: '2000456800', mobile: '+91-98200-22345', email: 'phoenix@central.co.in' },
      { name: 'Central - Select City Walk', city: 'Delhi', location: 'Select City Walk', sapCustomerCode: '2000456801', mobile: '+91-98200-22346', email: 'selectcity@central.co.in' },
      { name: 'Central - Forum Mall', city: 'Bangalore', location: 'Forum Mall', sapCustomerCode: '2000456802', mobile: '+91-98200-22347', email: 'forum@central.co.in' },
    ],
  },
  {
    id: 3,
    partnerName: 'Lifestyle',
    contact: '+91-98200-32345',
    dataFormat: 'Lifestyle Format v1',
    submissionFrequency: 'Daily',
    status: 'Inactive',
    hasSalesDataFormat: false,
    stores: [
      { name: 'Lifestyle - Ambience Mall', city: 'Gurgaon', location: 'Ambience Mall', sapCustomerCode: '2000456803', mobile: '+91-98200-32345', email: 'ambience@lifestyle.co.in' },
      { name: 'Lifestyle - Forum Mall', city: 'Bangalore', location: 'Forum Mall', sapCustomerCode: '2000456804', mobile: '+91-98200-32346', email: 'forum@lifestyle.co.in' },
      { name: 'Lifestyle - Select City Walk', city: 'Delhi', location: 'Select City Walk', sapCustomerCode: '2000456805', mobile: '+91-98200-32347', email: 'selectcity@lifestyle.co.in' },
    ],
  },
]

// Required headers for standardized partner master upload
const requiredPartnerHeaders = [
  'SIS Partner Name',
  'Store Name',
  'City',
  'Location',
  'SAP Customer Code',
  'Mobile',
  'Email',
]

// Master data format configuration
const masterDataFormat = [
  { id: 1, columnName: 'Co. Code', dataType: 'Numeric', required: true, sampleData1: '9030', sampleData2: '9030', status: 'Active' },
  { id: 2, columnName: 'Brand Name', dataType: 'Text', required: true, sampleData1: 'Coach', sampleData2: 'Coach', status: 'Active' },
  { id: 3, columnName: 'Customer Code in SAP', dataType: 'Numeric', required: true, sampleData1: '2000132106', sampleData2: '2000132106', status: 'Active' },
  { id: 4, columnName: 'SIS Partner Name', dataType: 'Text', required: true, sampleData1: 'Vijay Store Pvt. Ltd.', sampleData2: 'Vijay Store Pvt. Ltd.', status: 'Active' },
  { id: 5, columnName: 'Site Code', dataType: 'Text', required: false, sampleData1: '', sampleData2: '', status: 'Active' },
  { id: 6, columnName: 'Location Name', dataType: 'Text', required: true, sampleData1: 'Model Town, Delhi', sampleData2: 'Model Town, Delhi', status: 'Active' },
  { id: 7, columnName: 'Bill/Invoice No.', dataType: 'Text', required: false, sampleData1: '', sampleData2: '', status: 'Active' },
  { id: 8, columnName: 'Sales Type', dataType: 'Text', required: true, sampleData1: 'EOSS', sampleData2: 'EOSS', status: 'Active' },
  { id: 9, columnName: 'Date', dataType: 'Date', required: true, sampleData1: '01/07/2025', sampleData2: '05/07/2025', status: 'Active' },
  { id: 10, columnName: 'Month', dataType: 'Text', required: true, sampleData1: 'July', sampleData2: 'July', status: 'Active' },
  { id: 11, columnName: 'Year', dataType: 'Numeric', required: true, sampleData1: '2025', sampleData2: '2025', status: 'Active' },
  { id: 12, columnName: 'Week', dataType: 'Numeric', required: false, sampleData1: '', sampleData2: '', status: 'Active' },
  { id: 13, columnName: 'Barcode', dataType: 'Numeric', required: true, sampleData1: '722947579073', sampleData2: '196395087211', status: 'Active' },
  { id: 14, columnName: 'SAP Code', dataType: 'Numeric', required: true, sampleData1: '410344291001', sampleData2: '410407056002', status: 'Active' },
  { id: 15, columnName: 'Style No.', dataType: 'Text', required: true, sampleData1: 'CD974', sampleData2: 'CM339', status: 'Active' },
  { id: 16, columnName: 'Classification', dataType: 'Text', required: true, sampleData1: 'ACCESSORIES', sampleData2: 'ACCESSORIES', status: 'Active' },
  { id: 17, columnName: 'Family', dataType: 'Text', required: true, sampleData1: '', sampleData2: '', status: 'Active' },
  { id: 18, columnName: 'Product Category', dataType: 'Text', required: true, sampleData1: 'SCARF', sampleData2: 'BELT', status: 'Active' },
  { id: 19, columnName: 'Product Desp.', dataType: 'Text', required: true, sampleData1: 'MTL SIG C SHL', sampleData2: '32MM CTS BLT SGU', status: 'Active' },
  { id: 20, columnName: 'Season', dataType: 'Text', required: true, sampleData1: 'SS23', sampleData2: 'AW24', status: 'Active' },
  { id: 21, columnName: 'Gender', dataType: 'Text', required: true, sampleData1: 'WOMEN', sampleData2: 'MEN', status: 'Active' },
  { id: 22, columnName: 'Qty', dataType: 'Numeric', required: true, sampleData1: '1', sampleData2: '1', status: 'Active' },
  { id: 23, columnName: 'MRP', dataType: 'Currency', required: true, sampleData1: '29,500.00', sampleData2: '20,500.00', status: 'Active' },
  { id: 24, columnName: 'MRP Val', dataType: 'Currency', required: true, sampleData1: '', sampleData2: '', status: 'Active' },
  { id: 25, columnName: 'Disc. %', dataType: 'Percentage', required: true, sampleData1: '35%', sampleData2: '20%', status: 'Active' },
  { id: 26, columnName: 'Disc', dataType: 'Currency', required: true, sampleData1: '10,325.00', sampleData2: '4,100.00', status: 'Active' },
  { id: 27, columnName: 'GSV', dataType: 'Currency', required: true, sampleData1: '19,175', sampleData2: '16,400', status: 'Active' },
  { id: 28, columnName: 'HSN', dataType: 'Numeric', required: true, sampleData1: '62142090', sampleData2: '42033000', status: 'Active' },
  { id: 29, columnName: 'GST Rate', dataType: 'Percentage', required: true, sampleData1: '0.12', sampleData2: '0.18', status: 'Active' },
  { id: 30, columnName: 'Tax Amount', dataType: 'Currency', required: true, sampleData1: '2,301.00', sampleData2: '2,952.00', status: 'Active' },
  { id: 31, columnName: 'Net', dataType: 'Currency', required: true, sampleData1: '16,874.00', sampleData2: '13,448.00', status: 'Active' },
  { id: 32, columnName: 'LC - MAP', dataType: 'Currency', required: true, sampleData1: '9922.71', sampleData2: '6829.82', status: 'Active' },
  { id: 33, columnName: 'Total LC', dataType: 'Currency', required: true, sampleData1: '9922.71', sampleData2: '6829.82', status: 'Active' },
]

// Get all field names from master data format for mapping
const FINAL_FIELDS = masterDataFormat.map(field => field.columnName)

// Available fields for mapping based on source type
const ITEM_MASTER_FIELDS = [
  { value: 'articleCode', label: 'Article Code', description: 'SAP Article Code' },
  { value: 'eanCode', label: 'EAN Code', description: 'Barcode/EAN Code' },
  { value: 'brandId', label: 'Brand ID', description: 'Brand Identifier' },
  { value: 'brandDesc', label: 'Brand Description', description: 'Brand Name' },
  { value: 'alu', label: 'ALU', description: 'Additional Lookup Unit' },
  { value: 'styleCode', label: 'Style Code', description: 'Product Style Code' },
  { value: 'section', label: 'Section', description: 'Product Section' },
  { value: 'category', label: 'Category', description: 'Product Category' },
  { value: 'styleDescription', label: 'Style Description', description: 'Product Description' },
  { value: 'season', label: 'Season', description: 'Product Season' },
  { value: 'gender', label: 'Gender', description: 'Target Gender' },
  { value: 'sapMrp', label: 'SAP MRP', description: 'Maximum Retail Price' },
  { value: 'hsnCode', label: 'HSN Code', description: 'Harmonized System Code' },
  { value: 'gstRate', label: 'GST Rate', description: 'Goods and Services Tax Rate' },
  { value: 'lcValue', label: 'LC Value', description: 'Landed Cost Value' },
]

const BRAND_MASTER_FIELDS = [
  { value: 'brandId', label: 'Brand ID', description: 'Brand Identifier' },
  { value: 'brandName', label: 'Brand Name', description: 'Brand Name' },
  { value: 'companyCode', label: 'Company Code', description: 'Company Code' },
  { value: 'plannerName', label: 'Planner Name', description: 'Brand Planner Name' },
  { value: 'plannerEmail', label: 'Planner Email', description: 'Brand Planner Email' },
  { value: 'plannerMobile', label: 'Planner Mobile', description: 'Brand Planner Mobile' },
  { value: 'status', label: 'Status', description: 'Brand Status' },
]

const PARTNER_MASTER_FIELDS = [
  { value: 'partnerName', label: 'Partner Name', description: 'SIS Partner Name' },
  { value: 'contact', label: 'Contact', description: 'Partner Contact Person' },
  { value: 'dataFormat', label: 'Data Format', description: 'Submission Data Format' },
  { value: 'submissionFrequency', label: 'Submission Frequency', description: 'Data Submission Frequency' },
  { value: 'status', label: 'Status', description: 'Partner Status' },
  { value: 'storeName', label: 'Store Name', description: 'Individual Store Name' },
  { value: 'city', label: 'City', description: 'Store City' },
  { value: 'location', label: 'Location', description: 'Store Location/Address' },
  { value: 'sapCustomerCode', label: 'SAP Customer Code', description: 'SAP Customer Code for Store' },
  { value: 'mobile', label: 'Mobile', description: 'Store Contact Mobile' },
  { value: 'email', label: 'Email', description: 'Store Contact Email' },
]

// Function to get submission format fields for a specific partner
const getSubmissionFormatFields = (partnerName: string, formats: SubmissionFormat[]) => {
  const partnerFormat = formats.find(f => f.partnerName === partnerName && f.isActive)
  if (!partnerFormat) return []
  
  return partnerFormat.columns.map(col => ({
    value: col.columnName,
    label: col.columnName,
    description: col.description || `${col.dataType} field${col.isMandatory ? ' (Required)' : ' (Optional)'}`,
    dataType: col.dataType,
    isMandatory: col.isMandatory
  }))
}

// Item Master (read-only except status)
interface ItemMasterRecord {
  id: number
  articleCode: string
  eanCode: string
  brandId: string
  brandDesc: string
  alu: string
  styleCode: string
  section: string
  category: string
  styleDescription: string
  season: string
  gender: string
  sapMrp: string
  hsnCode: string
  gstRate: string
  lcValue: string
  status: 'Active' | 'Inactive'
}

const mockItems: ItemMasterRecord[] = [
  {
    id: 1,
    articleCode: '410198685001',
    eanCode: '723763273916',
    brandId: 'J353',
    brandDesc: 'ARMANI EXCHANGE',
    alu: '',
    styleCode: 'AX2620',
    section: 'LICENCEE',
    category: 'Watches',
    styleDescription: 'DREX RND IPB B, BLACK/BLACK/BLACK, 22MM',
    season: 'Summer',
    gender: 'MEN',
    sapMrp: '13,495',
    hsnCode: '91022900',
    gstRate: '18%',
    lcValue: '3400',
    status: 'Active',
  },
  {
    id: 2,
    articleCode: '410198685002',
    eanCode: '723763273917',
    brandId: 'J353',
    brandDesc: 'ARMANI EXCHANGE',
    alu: '',
    styleCode: 'AX2621',
    section: 'LICENCEE',
    category: 'Watches',
    styleDescription: 'DREX RND IPB B, BLUE/BLUE/BLUE, 22MM',
    season: 'Summer',
    gender: 'MEN',
    sapMrp: '12,995',
    hsnCode: '91022900',
    gstRate: '18%',
    lcValue: '3300',
    status: 'Inactive',
  },
]

// Categories and Cities removed from SIS Admin

// Mock data for brands
const mockBrands: Brand[] = [
  { id: '1', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', plannerName: 'John Doe', plannerEmail: 'john.doe@reliance.com', plannerMobile: '+91-98765-43210', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '2', brandId: 'BR002', brandName: 'Adidas', companyCode: '9030', plannerName: 'John Doe', plannerEmail: 'john.doe@reliance.com', plannerMobile: '+91-98765-43210', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '3', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', plannerName: 'John Doe', plannerEmail: 'john.doe@reliance.com', plannerMobile: '+91-98765-43210', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '4', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', plannerName: 'Sarah Wilson', plannerEmail: 'sarah.wilson@reliance.com', plannerMobile: '+91-98765-43211', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '5', brandId: 'BR005', brandName: 'Under Armour', companyCode: '9033', plannerName: 'Sarah Wilson', plannerEmail: 'sarah.wilson@reliance.com', plannerMobile: '+91-98765-43211', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '6', brandId: 'BR006', brandName: 'New Balance', companyCode: '9034', plannerName: 'John Doe', plannerEmail: 'john.doe@reliance.com', plannerMobile: '+91-98765-43210', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '7', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', plannerName: 'Mike Johnson', plannerEmail: 'mike.johnson@reliance.com', plannerMobile: '+91-98765-43212', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '8', brandId: 'BR008', brandName: 'Vans', companyCode: '9036', plannerName: 'Mike Johnson', plannerEmail: 'mike.johnson@reliance.com', plannerMobile: '+91-98765-43212', status: 'Active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
]

// Mock data for brand mappings
const mockBrandMappings: BrandMapping[] = [
  // Nike (John Doe) - All Shoppers Stop stores
  { id: '1', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Andheri West Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '2', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Colaba Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '3', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Koramangala Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '4', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Rajouri Garden Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '5', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Model Town Store', status: 'Active', createdAt: '2024-01-01' },
  
  // Adidas (John Doe) - Selected Shoppers Stop stores
  { id: '6', brandId: 'BR002', brandName: 'Adidas', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Andheri West Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '7', brandId: 'BR002', brandName: 'Adidas', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Koramangala Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '8', brandId: 'BR002', brandName: 'Adidas', companyCode: '9030', sisPartnerName: 'Shoppers Stop', storeName: 'Rajouri Garden Store', status: 'Active', createdAt: '2024-01-01' },
  
  // Puma (John Doe) - All Shoppers Stop stores
  { id: '9', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', sisPartnerName: 'Shoppers Stop', storeName: 'Andheri West Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '10', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', sisPartnerName: 'Shoppers Stop', storeName: 'Colaba Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '11', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', sisPartnerName: 'Shoppers Stop', storeName: 'Koramangala Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '12', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', sisPartnerName: 'Shoppers Stop', storeName: 'Rajouri Garden Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '13', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', sisPartnerName: 'Shoppers Stop', storeName: 'Model Town Store', status: 'Active', createdAt: '2024-01-01' },
  
  // New Balance (John Doe) - Selected stores
  { id: '14', brandId: 'BR006', brandName: 'New Balance', companyCode: '9034', sisPartnerName: 'Shoppers Stop', storeName: 'Andheri West Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '15', brandId: 'BR006', brandName: 'New Balance', companyCode: '9034', sisPartnerName: 'Shoppers Stop', storeName: 'Koramangala Store', status: 'Active', createdAt: '2024-01-01' },
  
  // Reebok (Sarah Wilson) - All stores
  { id: '16', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Shoppers Stop', storeName: 'Andheri West Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '17', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Shoppers Stop', storeName: 'Colaba Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '18', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Shoppers Stop', storeName: 'Koramangala Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '19', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Shoppers Stop', storeName: 'Rajouri Garden Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '20', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Shoppers Stop', storeName: 'Model Town Store', status: 'Active', createdAt: '2024-01-01' },
  
  // Under Armour (Sarah Wilson) - Selected stores
  { id: '21', brandId: 'BR005', brandName: 'Under Armour', companyCode: '9033', sisPartnerName: 'Shoppers Stop', storeName: 'Andheri West Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '22', brandId: 'BR005', brandName: 'Under Armour', companyCode: '9033', sisPartnerName: 'Shoppers Stop', storeName: 'Rajouri Garden Store', status: 'Active', createdAt: '2024-01-01' },
  
  // Converse (Mike Johnson) - All stores
  { id: '23', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Shoppers Stop', storeName: 'Andheri West Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '24', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Shoppers Stop', storeName: 'Colaba Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '25', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Shoppers Stop', storeName: 'Koramangala Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '26', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Shoppers Stop', storeName: 'Rajouri Garden Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '27', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Shoppers Stop', storeName: 'Model Town Store', status: 'Active', createdAt: '2024-01-01' },
  
  // Vans (Mike Johnson) - Selected stores
  { id: '28', brandId: 'BR008', brandName: 'Vans', companyCode: '9036', sisPartnerName: 'Shoppers Stop', storeName: 'Colaba Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '29', brandId: 'BR008', brandName: 'Vans', companyCode: '9036', sisPartnerName: 'Shoppers Stop', storeName: 'Koramangala Store', status: 'Active', createdAt: '2024-01-01' },
  { id: '30', brandId: 'BR008', brandName: 'Vans', companyCode: '9036', sisPartnerName: 'Shoppers Stop', storeName: 'Model Town Store', status: 'Active', createdAt: '2024-01-01' },
  
  // Additional mappings for Central and Lifestyle partners
  // Nike (John Doe) - Central stores
  { id: '31', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', sisPartnerName: 'Central', storeName: 'Central - Phoenix MarketCity', status: 'Active', createdAt: '2024-01-01' },
  { id: '32', brandId: 'BR001', brandName: 'Nike', companyCode: '9030', sisPartnerName: 'Central', storeName: 'Central - Select City Walk', status: 'Active', createdAt: '2024-01-01' },
  
  // Adidas (John Doe) - Central stores
  { id: '33', brandId: 'BR002', brandName: 'Adidas', companyCode: '9030', sisPartnerName: 'Central', storeName: 'Central - Phoenix MarketCity', status: 'Active', createdAt: '2024-01-01' },
  { id: '34', brandId: 'BR002', brandName: 'Adidas', companyCode: '9030', sisPartnerName: 'Central', storeName: 'Central - Forum Mall', status: 'Active', createdAt: '2024-01-01' },
  
  // Puma (John Doe) - Lifestyle stores
  { id: '35', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Ambience Mall', status: 'Active', createdAt: '2024-01-01' },
  { id: '36', brandId: 'BR003', brandName: 'Puma', companyCode: '9031', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Forum Mall', status: 'Active', createdAt: '2024-01-01' },
  
  // New Balance (John Doe) - Lifestyle stores
  { id: '37', brandId: 'BR006', brandName: 'New Balance', companyCode: '9034', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Ambience Mall', status: 'Active', createdAt: '2024-01-01' },
  { id: '38', brandId: 'BR006', brandName: 'New Balance', companyCode: '9034', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Select City Walk', status: 'Active', createdAt: '2024-01-01' },
  
  // Reebok (Sarah Wilson) - Central stores
  { id: '39', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Central', storeName: 'Central - Phoenix MarketCity', status: 'Active', createdAt: '2024-01-01' },
  { id: '40', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Central', storeName: 'Central - Select City Walk', status: 'Active', createdAt: '2024-01-01' },
  { id: '41', brandId: 'BR004', brandName: 'Reebok', companyCode: '9032', sisPartnerName: 'Central', storeName: 'Central - Forum Mall', status: 'Active', createdAt: '2024-01-01' },
  
  // Under Armour (Sarah Wilson) - Lifestyle stores
  { id: '42', brandId: 'BR005', brandName: 'Under Armour', companyCode: '9033', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Ambience Mall', status: 'Active', createdAt: '2024-01-01' },
  { id: '43', brandId: 'BR005', brandName: 'Under Armour', companyCode: '9033', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Forum Mall', status: 'Active', createdAt: '2024-01-01' },
  
  // Converse (Mike Johnson) - Central stores
  { id: '44', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Central', storeName: 'Central - Phoenix MarketCity', status: 'Active', createdAt: '2024-01-01' },
  { id: '45', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Central', storeName: 'Central - Select City Walk', status: 'Active', createdAt: '2024-01-01' },
  { id: '46', brandId: 'BR007', brandName: 'Converse', companyCode: '9035', sisPartnerName: 'Central', storeName: 'Central - Forum Mall', status: 'Active', createdAt: '2024-01-01' },
  
  // Vans (Mike Johnson) - Lifestyle stores
  { id: '47', brandId: 'BR008', brandName: 'Vans', companyCode: '9036', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Forum Mall', status: 'Active', createdAt: '2024-01-01' },
  { id: '48', brandId: 'BR008', brandName: 'Vans', companyCode: '9036', sisPartnerName: 'Lifestyle', storeName: 'Lifestyle - Select City Walk', status: 'Active', createdAt: '2024-01-01' },
]

const SISAdmin = () => {
  const [tabValue, setTabValue] = useState(0)
  const [openDialog, setOpenDialog] = useState(false)
  const [dialogType, setDialogType] = useState('')
  const [editingItem, setEditingItem] = useState<any>(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })

  // Partner data state (allows replacing with uploaded data for prototype)
  const [partners, setPartners] = useState<SISPartnerItem[]>([...mockPartners])
  const [importedPartners, setImportedPartners] = useState<SISPartnerItem[] | null>(null)
  const [partnerPreview, setPartnerPreview] = useState<any[]>([])
  const [partnerPreviewOpen, setPartnerPreviewOpen] = useState(false)
  const [uploadedFileName, setUploadedFileName] = useState<string>('')
  const [expandedPartnerId, setExpandedPartnerId] = useState<number | null>(null)
  
  // Submission Formats state
  const [submissionFormats, setSubmissionFormats] = useState<SubmissionFormat[]>([
    // Sample submission format for Shoppers Stop
    {
      id: 'format_1',
      name: 'Standard v1',
      description: 'Standard sales data submission format',
      partnerId: 1,
      partnerName: 'Shoppers Stop',
      columns: [
        { id: 'col_1', columnName: 'Transaction Date', dataType: 'Date', isMandatory: true, description: 'Date of the transaction', sampleValue: '2024-01-15' },
        { id: 'col_2', columnName: 'Store Code', dataType: 'Text', isMandatory: true, description: 'Unique store identifier', sampleValue: 'SS001' },
        { id: 'col_3', columnName: 'Store Name', dataType: 'Text', isMandatory: true, description: 'Name of the store', sampleValue: 'Shoppers Stop - Andheri' },
        { id: 'col_4', columnName: 'Brand Code', dataType: 'Text', isMandatory: true, description: 'Brand identifier code', sampleValue: 'BR001' },
        { id: 'col_5', columnName: 'Product SKU', dataType: 'Text', isMandatory: true, description: 'Product SKU code', sampleValue: 'SKU001' },
        { id: 'col_6', columnName: 'Quantity Sold', dataType: 'Numeric', isMandatory: true, description: 'Number of units sold', sampleValue: '25' },
        { id: 'col_7', columnName: 'Unit Price', dataType: 'Currency', isMandatory: true, description: 'Price per unit', sampleValue: '1500.00' },
        { id: 'col_8', columnName: 'Total Amount', dataType: 'Currency', isMandatory: true, description: 'Total transaction amount', sampleValue: '37500.00' },
        { id: 'col_9', columnName: 'Discount %', dataType: 'Percentage', isMandatory: false, description: 'Discount percentage applied', sampleValue: '10%' },
        { id: 'col_10', columnName: 'Payment Method', dataType: 'Text', isMandatory: false, description: 'Method of payment', sampleValue: 'Card' },
      ],
      createdAt: '2024-01-01T00:00:00Z',
      isActive: true
    },
    // Sample submission format for Central
    {
      id: 'format_2',
      name: 'Central Format v2',
      description: 'Central Retail Corporation submission format',
      partnerId: 2,
      partnerName: 'Central',
      columns: [
        { id: 'col_11', columnName: 'Date', dataType: 'Date', isMandatory: true, description: 'Transaction date', sampleValue: '2024-01-15' },
        { id: 'col_12', columnName: 'Store ID', dataType: 'Text', isMandatory: true, description: 'Store identifier', sampleValue: 'CENT001' },
        { id: 'col_13', columnName: 'Location', dataType: 'Text', isMandatory: true, description: 'Store location', sampleValue: 'Phoenix MarketCity' },
        { id: 'col_14', columnName: 'Brand', dataType: 'Text', isMandatory: true, description: 'Brand name', sampleValue: 'Nike' },
        { id: 'col_15', columnName: 'SKU', dataType: 'Text', isMandatory: true, description: 'Product SKU', sampleValue: 'NIKE001' },
        { id: 'col_16', columnName: 'Qty', dataType: 'Numeric', isMandatory: true, description: 'Quantity sold', sampleValue: '15' },
        { id: 'col_17', columnName: 'Value', dataType: 'Currency', isMandatory: true, description: 'Transaction value', sampleValue: '22500.00' },
        { id: 'col_18', columnName: 'MRP', dataType: 'Currency', isMandatory: true, description: 'Maximum retail price', sampleValue: '25000.00' },
        { id: 'col_19', columnName: 'Discount', dataType: 'Currency', isMandatory: true, description: 'Discount amount', sampleValue: '2500.00' },
      ],
      createdAt: '2024-01-01T00:00:00Z',
      isActive: true
    },
    // Sample submission format for Lifestyle
    {
      id: 'format_3',
      name: 'Lifestyle Format v1',
      description: 'Lifestyle International submission format',
      partnerId: 3,
      partnerName: 'Lifestyle',
      columns: [
        { id: 'col_20', columnName: 'Transaction Date', dataType: 'Date', isMandatory: true, description: 'Date of transaction', sampleValue: '2024-01-15' },
        { id: 'col_21', columnName: 'Store ID', dataType: 'Text', isMandatory: true, description: 'Store identifier', sampleValue: 'LIFE001' },
        { id: 'col_22', columnName: 'Store Name', dataType: 'Text', isMandatory: true, description: 'Store name', sampleValue: 'Lifestyle - Connaught Place' },
        { id: 'col_23', columnName: 'Brand Code', dataType: 'Text', isMandatory: true, description: 'Brand code', sampleValue: 'BR002' },
        { id: 'col_24', columnName: 'Product Code', dataType: 'Text', isMandatory: true, description: 'Product code', sampleValue: 'PROD001' },
        { id: 'col_25', columnName: 'Units', dataType: 'Numeric', isMandatory: true, description: 'Units sold', sampleValue: '30' },
        { id: 'col_26', columnName: 'Net Sales', dataType: 'Currency', isMandatory: true, description: 'Net sales amount', sampleValue: '30000.00' },
        { id: 'col_27', columnName: 'Gross Sales', dataType: 'Currency', isMandatory: true, description: 'Gross sales amount', sampleValue: '36000.00' },
      ],
      createdAt: '2024-01-01T00:00:00Z',
      isActive: true
    }
  ])
  const [formatDialogOpen, setFormatDialogOpen] = useState(false)
  const [editingFormat, setEditingFormat] = useState<SubmissionFormat | null>(null)
  const [formatColumns, setFormatColumns] = useState<FormatColumn[]>([])
  const [selectedPartnerForFormat, setSelectedPartnerForFormat] = useState<SISPartnerItem | null>(null)

  // Brand Management state
  const [brands, setBrands] = useState<Brand[]>([...mockBrands])
  const [items, setItems] = useState<ItemMasterRecord[]>([...mockItems])
  const [brandMappings, setBrandMappings] = useState<BrandMapping[]>([...mockBrandMappings])
  const [selectedMappingPartner, setSelectedMappingPartner] = useState<string>('')
  const [fieldMappings, setFieldMappings] = useState<Record<string, FieldMappingRow[]>>(() => {
    try {
      const raw = localStorage.getItem('sis_admin_field_mappings')
      const parsed = raw ? JSON.parse(raw) : {}
      if (Array.isArray(parsed)) {
        return { GLOBAL: parsed as FieldMappingRow[] }
      }
      return parsed && typeof parsed === 'object' ? parsed : {}
    } catch { return {} }
  })
  const [incomingHeaders, setIncomingHeaders] = useState<string[]>([])
  const [brandDialogOpen, setBrandDialogOpen] = useState(false)
  const [mappingDialogOpen, setMappingDialogOpen] = useState(false)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [editingMapping, setEditingMapping] = useState<BrandMapping | null>(null)
  const [brandPreview, setBrandPreview] = useState<any[]>([])
  const [brandPreviewOpen, setBrandPreviewOpen] = useState(false)

  // Persist key admin datasets to localStorage for use across the app (prototype wiring)
  React.useEffect(() => {
    try {
      localStorage.setItem('sis_admin_partners', JSON.stringify(partners))
    } catch {}
  }, [partners])

  React.useEffect(() => {
    try {
      localStorage.setItem('sis_admin_brand_mappings', JSON.stringify(brandMappings))
    } catch {}
  }, [brandMappings])

  React.useEffect(() => {
    try {
      localStorage.setItem('sis_admin_brands', JSON.stringify(brands))
    } catch {}
  }, [brands])
  React.useEffect(() => {
    try {
      localStorage.setItem('sis_admin_items', JSON.stringify(items))
    } catch {}
  }, [items])
  React.useEffect(() => {
    try {
      localStorage.setItem('sis_admin_field_mappings', JSON.stringify(fieldMappings))
    } catch {}
  }, [fieldMappings])

  // Load latest submission headers for the selected partner to drive the list view
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem('sis_planner_submissions')
      const subs: any[] = raw ? JSON.parse(raw) : []
      const partnerName = selectedMappingPartner || partners[0]?.partnerName
      if (!partnerName) { setIncomingHeaders([]); return }
      const matches = subs.filter(s => String(s.partnerName) === String(partnerName) && Array.isArray(s.csvHeaders))
      if (matches.length === 0) { setIncomingHeaders([]); return }
      const latest = matches.reduce((acc, x) => (new Date(x.uploadedAt) > new Date(acc.uploadedAt) ? x : acc))
      setIncomingHeaders(latest.csvHeaders || [])
    } catch { setIncomingHeaders([]) }
  }, [selectedMappingPartner, partners])
  const [uploadedBrandFileName, setUploadedBrandFileName] = useState<string>('')

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  const handleOpenDialog = (type: string, item?: any) => {
    setDialogType(type)
    setEditingItem(item || null)
    setOpenDialog(true)
  }

  // --- Field Mapping Tab ---
  const updateFieldMappingRow = (id: string, key: 'finalField' | 'sourceType' | 'sourceField', value: any) => {
    const partner = selectedMappingPartner || (partners[0]?.partnerName || 'GLOBAL')
    const list = fieldMappings[partner] || []
    const updated = list.map(r => r.id === id ? { ...r, [key]: value } : r)
    setFieldMappings(prev => ({ ...prev, [partner]: updated }))
  }
  const renderFieldMappingTab = () => {
    const partnerNames = partners.map(p => p.partnerName)
    const activePartner = selectedMappingPartner || partnerNames[0] || 'GLOBAL'
    const list = fieldMappings[activePartner] || []
    const usedFinalsByOther = (exceptId?: string) => new Set(list.filter(m => m.id !== exceptId && m.sourceType === 'Partner File' && m.sourceField).map(m => m.finalField))
    const upsertMappingForHeader = (header: string, finalField: FinalFieldKey) => {
      const existing = list.find(m => m.sourceType === 'Partner File' && m.sourceField === header)
      if (existing) {
        updateFieldMappingRow(existing.id, 'finalField', finalField)
      } else {
        const next: FieldMappingRow = { id: `${Date.now()}_${header}`, finalField, sourceType: 'Partner File', sourceField: header }
        setFieldMappings(prev => ({ ...prev, [activePartner]: [...list, next] }))
      }
    }
    return (
      <Box>
        <Alert severity="info" sx={{ mb: 2 }}>
          Partner-specific mapping. Below are all columns detected from the latest uploaded file for this partner. Map each to a final field.
        </Alert>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel id="mapping-partner">SIS Partner</InputLabel>
              <Select labelId="mapping-partner" label="SIS Partner" value={activePartner} onChange={(e) => setSelectedMappingPartner(String(e.target.value))}>
                {partnerNames.map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">Detected columns: {incomingHeaders.length}</Typography>
          </Grid>
        </Grid>

        {/* Mapping Summary */}
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h6" color="primary.main">
                  {FINAL_FIELDS.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Fields Available
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h6" color="success.main">
                  {list.filter(m => m.sourceType === 'Partner File' && m.finalField).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Mapped from Partner File
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h6" color="info.main">
                  {list.filter(m => m.sourceType !== 'Partner File' && m.sourceType && m.sourceField).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Mapped from Master Data
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h6" color="warning.main">
                  {FINAL_FIELDS.length - list.filter(m => m.finalField && (m.sourceType === 'Partner File' ? m.sourceField : m.sourceField)).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Unmapped Fields
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </Box>
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Incoming Column</TableCell>
                <TableCell>Map To Final Field</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {incomingHeaders.map((header) => {
                const existing = list.find(m => m.sourceType === 'Partner File' && m.sourceField === header)
                const selectedFinal = existing?.finalField || ''
                const disabledSet = usedFinalsByOther(existing?.id)
                return (
                  <TableRow key={header}>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{header}</TableCell>
                    <TableCell sx={{ minWidth: 240 }}>
                      <FormControl size="small" fullWidth>
                        <InputLabel id={`map-${header}`}>Final Field</InputLabel>
                        <Select labelId={`map-${header}`} label="Final Field" value={selectedFinal} onChange={(e) => upsertMappingForHeader(header, e.target.value as FinalFieldKey)}>
                          <MenuItem value="">
                            <em>Unmapped</em>
                          </MenuItem>
                          {FINAL_FIELDS.map(ff => (
                            <MenuItem key={ff} value={ff} disabled={disabledSet.has(ff)}>{ff}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>
                  </TableRow>
                )
              })}
              {incomingHeaders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2}>
                    <Typography variant="body2" color="text.secondary">No recent file headers found for {activePartner}. Upload a sample file via Sales Data to enable mapping.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle1" gutterBottom>Master-derived fields</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Map any remaining final fields to Item Master, Brand Master, Partner Master, or Partner Submission Format attributes. 
            Select a source type to see available fields in the dropdown.
          </Typography>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Final Field</TableCell>
                  <TableCell>Data Type</TableCell>
                  <TableCell>Required</TableCell>
                  <TableCell>Source Type</TableCell>
                  <TableCell>Master Field Name</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {FINAL_FIELDS.map(ff => {
                  const fieldInfo = masterDataFormat.find(f => f.columnName === ff)
                  const existing = list.find(m => m.finalField === ff && m.sourceType !== 'Partner File')
                  const selectedType = existing?.sourceType || ''
                  const sourceField = existing?.sourceField || ''
                  const handleTypeChange = (val: SourceType) => {
                    if (!val) return
                    
                    // Re-find existing mapping to ensure we have fresh data
                    const currentList = fieldMappings[activePartner] || []
                    const currentExisting = currentList.find(m => m.finalField === ff && m.sourceType !== 'Partner File')
                    
                    if (currentExisting) {
                      // Update both source type and clear source field in one operation
                      const updated = currentList.map(r => 
                        r.id === currentExisting.id 
                          ? { ...r, sourceType: val, sourceField: '' } 
                          : r
                      )
                      setFieldMappings(prev => ({ ...prev, [activePartner]: updated }))
                    } else {
                      const next: FieldMappingRow = { id: `${Date.now()}_${ff}`, finalField: ff, sourceType: val, sourceField: '' }
                      setFieldMappings(prev => ({ ...prev, [activePartner]: [...currentList, next] }))
                    }
                  }
                  const handleFieldChange = (val: string) => {
                    // Re-find existing mapping to ensure we have fresh data
                    const currentList = fieldMappings[activePartner] || []
                    const currentExisting = currentList.find(m => m.finalField === ff && m.sourceType !== 'Partner File')
                    
                    if (currentExisting) {
                      updateFieldMappingRow(currentExisting.id, 'sourceField', val)
                    } else {
                      // Default to Item Master if not chosen yet
                      const next: FieldMappingRow = { id: `${Date.now()}_${ff}`, finalField: ff, sourceType: 'Item Master', sourceField: val }
                      setFieldMappings(prev => ({ ...prev, [activePartner]: [...currentList, next] }))
                    }
                  }
                  return (
                    <TableRow key={`master-${ff}`}>
                      <TableCell sx={{ minWidth: 200 }}>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">{ff}</Typography>
                          {fieldInfo?.sampleData1 && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              Sample: {fieldInfo.sampleData1}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ minWidth: 120 }}>
                        <Chip 
                          label={fieldInfo?.dataType || 'Text'} 
                          color={getDataTypeColor(fieldInfo?.dataType || 'Text')}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 100 }}>
                        <Chip 
                          label={fieldInfo?.required ? 'Required' : 'Optional'} 
                          color={fieldInfo?.required ? 'error' : 'default'}
                          size="small"
                          variant={fieldInfo?.required ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 180 }}>
                        <FormControl size="small" fullWidth>
                          <InputLabel id={`mst-src-${ff}`}>Source Type</InputLabel>
                          <Select 
                            labelId={`mst-src-${ff}`} 
                            label="Source Type" 
                            value={selectedType} 
                            onChange={(e) => handleTypeChange(e.target.value as SourceType)}
                          >
                            <MenuItem value="">
                              <em>Unmapped</em>
                            </MenuItem>
                            <MenuItem value="Item Master">
                              Item Master ({ITEM_MASTER_FIELDS.length} fields)
                            </MenuItem>
                            <MenuItem value="Brand Master">
                              Brand Master ({BRAND_MASTER_FIELDS.length} fields)
                            </MenuItem>
                            <MenuItem value="Partner Master">
                              Partner Master ({PARTNER_MASTER_FIELDS.length} fields)
                            </MenuItem>
                            <MenuItem value="Partner Submission Format">
                              Partner Submission Format ({getSubmissionFormatFields(activePartner, submissionFormats).length} fields)
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        {selectedType ? (
                          <FormControl size="small" fullWidth>
                            <InputLabel id={`mst-field-${ff}`}>Master Field</InputLabel>
                            <Select 
                              labelId={`mst-field-${ff}`} 
                              label="Master Field" 
                              value={sourceField} 
                              onChange={(e) => handleFieldChange(e.target.value)}
                            >
                              <MenuItem value="">
                                <em>Select Field</em>
                              </MenuItem>
                              {selectedType === 'Item Master' 
                                ? ITEM_MASTER_FIELDS.map(field => (
                                    <MenuItem key={field.value} value={field.value}>
                                      <Box>
                                        <Typography variant="body2" fontWeight="medium">
                                          {field.label}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          {field.description}
                                        </Typography>
                                      </Box>
                                    </MenuItem>
                                  ))
                                : selectedType === 'Brand Master'
                                ? BRAND_MASTER_FIELDS.map(field => (
                                    <MenuItem key={field.value} value={field.value}>
                                      <Box>
                                        <Typography variant="body2" fontWeight="medium">
                                          {field.label}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          {field.description}
                                        </Typography>
                                      </Box>
                                    </MenuItem>
                                  ))
                                : selectedType === 'Partner Master'
                                ? PARTNER_MASTER_FIELDS.map(field => (
                                    <MenuItem key={field.value} value={field.value}>
                                      <Box>
                                        <Typography variant="body2" fontWeight="medium">
                                          {field.label}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          {field.description}
                                        </Typography>
                                      </Box>
                                    </MenuItem>
                                  ))
                                : selectedType === 'Partner Submission Format'
                                ? getSubmissionFormatFields(activePartner, submissionFormats).map(field => (
                                    <MenuItem key={field.value} value={field.value}>
                                      <Box>
                                        <Typography variant="body2" fontWeight="medium">
                                          {field.label}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          {field.description}
                                        </Typography>
                                        {field.isMandatory && (
                                          <Chip 
                                            label="Required" 
                                            size="small" 
                                            color="error" 
                                            sx={{ ml: 1, height: 16, fontSize: '0.65rem' }}
                                          />
                                        )}
                                      </Box>
                                    </MenuItem>
                                  ))
                                : null
                              }
                            </Select>
                          </FormControl>
                        ) : (
                          <TextField 
                            size="small" 
                            fullWidth 
                            placeholder="Select source type first" 
                            disabled 
                            value=""
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>
    )
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingItem(null)
  }

  const handleSave = () => {
    // Mock save functionality for prototype
    setSnackbar({
      open: true,
      message: `${dialogType} saved successfully!`,
      severity: 'success'
    })
    handleCloseDialog()
  }

  const handleDelete = (_id: number | string) => {
    // Mock delete functionality for prototype
    setSnackbar({
      open: true,
      message: 'Item deleted successfully!',
      severity: 'success'
    })
  }

  const getDataTypeColor = (dataType: string) => {
    switch (dataType) {
      case 'Numeric': return 'primary'
      case 'Text': return 'default'
      case 'Date': return 'info'
      case 'Currency': return 'success'
      case 'Percentage': return 'warning'
      default: return 'default'
    }
  }

  // --- Partner Upload: Helpers and Handlers (UI prototype only) ---
  const downloadBlob = (content: string, fileName: string, contentType = 'text/csv;charset=utf-8;') => {
    const blob = new Blob([content], { type: contentType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDownloadPartnerTemplate = () => {
    const headers = requiredPartnerHeaders.join(',')
    const sampleRows = [
      'Shoppers Stop,Andheri West Store,Mumbai,Andheri West,2000456789,+91-98200-12345,andheri.store@shoppersstop.com',
      'Shoppers Stop,Colaba Store,Mumbai,Colaba,2000456790,+91-98200-12345,colaba.store@shoppersstop.com',
      'Shoppers Stop,Koramangala Store,Bangalore,Koramangala,2000456791,+91-98200-12345,koramangala.store@shoppersstop.com',
      'Shoppers Stop,Rajouri Garden Store,Delhi,Rajouri Garden,2000132106,+91-98200-12345,rajouri.store@shoppersstop.com',
      'Shoppers Stop,Model Town Store,Delhi,Model Town,2000132107,+91-98200-12345,modeltown.store@shoppersstop.com',
    ].join('\n')
    const csv = `${headers}\n${sampleRows}\n`
    downloadBlob(csv, 'partner_master_template.csv')
  }

  const parseCsvLine = (line: string): string[] => {
    const result: string[] = []
    let current = ''
    let inQuotes = false
    let i = 0
    while (i < line.length) {
      const char = line[i]
      if (char === '"') {
        if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
          current += '"'
          i += 2
          continue
        }
        inQuotes = !inQuotes
        i += 1
        continue
      }
      if (char === ',' && !inQuotes) {
        result.push(current)
        current = ''
        i += 1
        continue
      }
      current += char
      i += 1
    }
    result.push(current)
    return result.map(v => v.trim())
  }

  const parseCsvToObjects = (csvText: string): { rows: any[], headers: string[] } => {
    const normalized = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    const lines = normalized.split('\n').filter(l => l.trim().length > 0)
    if (lines.length === 0) return { rows: [], headers: [] }
    // Remove BOM if present
    if (lines[0].charCodeAt(0) === 0xFEFF) {
      lines[0] = lines[0].slice(1)
    }
    const headers = parseCsvLine(lines[0]).map(h => h.trim())
    const rows: any[] = []
    for (let idx = 1; idx < lines.length; idx += 1) {
      const values = parseCsvLine(lines[idx])
      if (values.every(v => v === '')) continue
      const obj: any = {}
      headers.forEach((h, i) => {
        obj[h] = values[i] ?? ''
      })
      rows.push(obj)
    }
    return { rows, headers }
  }

  const validatePartnerHeaders = (headers: string[]): { ok: boolean, missing: string[] } => {
    const missing = requiredPartnerHeaders.filter(req => !headers.includes(req))
    return { ok: missing.length === 0, missing }
  }

  const handlePartnerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadedFileName(file.name)
    try {
      const text = await file.text()
      const { rows, headers } = parseCsvToObjects(text)
      const { ok, missing } = validatePartnerHeaders(headers)
      if (!ok) {
        setSnackbar({ open: true, message: `Missing headers: ${missing.join(', ')}`, severity: 'error' })
        return
      }
      // Keep a small preview (first 20 rows)
      setPartnerPreview(rows.slice(0, 20))
      setPartnerPreviewOpen(true)
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to read file. Please try again.', severity: 'error' })
    } finally {
      // Reset input so the same file can be selected again
      e.target.value = ''
    }
  }

  const handleConfirmPartnerImport = () => {
    // Group rows by SIS Partner Name; aggregate stores; set contact and defaults
    const grouped = new Map<string, SISPartnerItem>()
    partnerPreview.forEach((row, _idx) => {
      // Normalize all to single SIS Partner if variant provided
      let partnerName = (row['SIS Partner Name'] || '').trim()
      if (/^shoppers stop/i.test(partnerName)) {
        partnerName = 'Shoppers Stop'
      }
      if (!partnerName) return
      const store: StoreInfo = {
        name: row['Store Name'] || '',
        city: row['City'] || '',
        location: row['Location'] || '',
        sapCustomerCode: row['SAP Customer Code'] || '',
        mobile: row['Mobile'] || '',
        email: row['Email'] || '',
      }
      if (!grouped.has(partnerName)) {
        grouped.set(partnerName, {
          id: grouped.size + 1,
          partnerName,
          contact: '',
          dataFormat: 'Standard v1',
          submissionFrequency: 'Weekly',
          status: 'Inactive', // New partners start as inactive
          hasSalesDataFormat: false, // No sales data format initially
          stores: [store],
        })
      } else {
        const existing = grouped.get(partnerName) as SISPartnerItem
        existing.stores.push(store)
      }
    })

    const mapped = Array.from(grouped.values())
    setImportedPartners(mapped)
    setPartners(mapped)
    setPartnerPreviewOpen(false)
    setSnackbar({ open: true, message: 'Partner master imported (prototype).', severity: 'success' })
  }

  const handleClearImportedPartners = () => {
    setImportedPartners(null)
    setPartners([...mockPartners])
    setUploadedFileName('')
    setSnackbar({ open: true, message: 'Cleared imported partner data.', severity: 'success' })
  }

  // --- Submission Format Management ---
  const handleOpenFormatDialog = (format?: SubmissionFormat, partner?: SISPartnerItem) => {
    setEditingFormat(format || null)
    if (format) {
      setFormatColumns([...format.columns])
    } else {
      setFormatColumns([])
    }
    // If partner is provided, pre-select it in the dialog
    if (partner) {
      // Store partner info for pre-selection
      setSelectedPartnerForFormat(partner)
    }
    setFormatDialogOpen(true)
  }

  const handleCloseFormatDialog = () => {
    setFormatDialogOpen(false)
    setEditingFormat(null)
    setFormatColumns([])
  }

  const addFormatColumn = () => {
    const newColumn: FormatColumn = {
      id: `col_${Date.now()}`,
      columnName: '',
      dataType: 'Text',
      isMandatory: false,
      description: '',
      sampleValue: '',
      validationRules: ''
    }
    setFormatColumns([...formatColumns, newColumn])
  }

  const updateFormatColumn = (index: number, field: keyof FormatColumn, value: any) => {
    const updated = [...formatColumns]
    updated[index] = { ...updated[index], [field]: value }
    setFormatColumns(updated)
  }

  const removeFormatColumn = (index: number) => {
    setFormatColumns(formatColumns.filter((_, i) => i !== index))
  }

  const handleSaveFormat = () => {
    // Get form values from the dialog
    const formatNameInput = document.querySelector('input[placeholder="e.g., Sales Data Format v2.1"]') as HTMLInputElement
    const descriptionInput = document.querySelector('textarea[placeholder="Describe the purpose and usage of this format"]') as HTMLTextAreaElement
    const partnerSelect = document.querySelector('select[aria-label="Assign to SIS Partner"]') as HTMLSelectElement
    
    const formatName = formatNameInput?.value || 'Unnamed Format'
    const description = descriptionInput?.value || ''
    const partnerId = parseInt(partnerSelect?.value) || 0
    const partnerName = partners.find(p => p.id === partnerId)?.partnerName || ''

    if (!editingFormat) {
      // Create new format
      const newFormat: SubmissionFormat = {
        id: `format_${Date.now()}`,
        name: formatName,
        description: description,
        partnerId: partnerId,
        partnerName: partnerName,
        columns: formatColumns,
        createdAt: new Date().toISOString(),
        isActive: true
      }
      setSubmissionFormats([...submissionFormats, newFormat])
      
      // Update the partner's dataFormat field and activate partner
      if (partnerId > 0) {
        const updatedPartners = partners.map(p => 
          p.id === partnerId ? { 
            ...p, 
            dataFormat: formatName,
            status: 'Active' as 'Active' | 'Inactive',
            hasSalesDataFormat: true
          } : p
        )
        setPartners(updatedPartners)
      }
      
      setSnackbar({ open: true, message: 'Submission format created successfully! Partner has been activated.', severity: 'success' })
    } else {
      // Update existing format
      const updated = submissionFormats.map(f => 
        f.id === editingFormat.id ? { 
          ...f, 
          name: formatName,
          description: description,
          partnerId: partnerId,
          partnerName: partnerName,
          columns: formatColumns 
        } : f
      )
      setSubmissionFormats(updated)
      
      // Update the partner's dataFormat field and ensure it's active
      if (partnerId > 0) {
        const updatedPartners = partners.map(p => 
          p.id === partnerId ? { 
            ...p, 
            dataFormat: formatName,
            status: 'Active' as 'Active' | 'Inactive',
            hasSalesDataFormat: true
          } : p
        )
        setPartners(updatedPartners)
      }
      
      setSnackbar({ open: true, message: 'Submission format updated successfully!', severity: 'success' })
    }
    handleCloseFormatDialog()
  }

  // --- Brand Management: Helpers and Handlers ---
  const requiredBrandHeaders = ['Brand ID', 'Brand Name', 'Company Code']

  const handleDownloadBrandTemplate = () => {
    const headers = requiredBrandHeaders.join(',')
    const sampleRows = [
      'BR001,Nike,9030',
      'BR002,Adidas,9030',
      'BR003,Puma,9031',
      'BR004,Reebok,9032',
      'BR005,Under Armour,9033',
    ].join('\n')
    const csv = `${headers}\n${sampleRows}\n`
    downloadBlob(csv, 'brand_master_template.csv')
  }

  const validateBrandHeaders = (headers: string[]): { ok: boolean, missing: string[] } => {
    const missing = requiredBrandHeaders.filter(req => !headers.includes(req))
    return { ok: missing.length === 0, missing }
  }

  const handleBrandFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadedBrandFileName(file.name)
    try {
      const text = await file.text()
      const { rows, headers } = parseCsvToObjects(text)
      const { ok, missing } = validateBrandHeaders(headers)
      if (!ok) {
        setSnackbar({ open: true, message: `Missing headers: ${missing.join(', ')}`, severity: 'error' })
        return
      }
      // Keep a small preview (first 20 rows)
      setBrandPreview(rows.slice(0, 20))
      setBrandPreviewOpen(true)
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to read file. Please try again.', severity: 'error' })
    } finally {
      // Reset input so the same file can be selected again
      e.target.value = ''
    }
  }

  const handleConfirmBrandImport = () => {
    const newBrands: Brand[] = brandPreview.map((row, idx) => ({
      id: `brand_${Date.now()}_${idx}`,
      brandId: row['Brand ID'] || '',
      brandName: row['Brand Name'] || '',
      companyCode: row['Company Code'] || '',
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))

    setBrands([...brands, ...newBrands])
    setBrandPreviewOpen(false)
    setSnackbar({ open: true, message: 'Brands imported successfully!', severity: 'success' })
  }

  const handleOpenBrandDialog = (brand?: Brand) => {
    setEditingBrand(brand || null)
    setBrandDialogOpen(true)
  }

  const handleCloseBrandDialog = () => {
    setBrandDialogOpen(false)
    setEditingBrand(null)
  }

  const handleSaveBrand = () => {
    // Get form values from the dialog
    const brandIdInput = document.querySelector('input[name="brandId"]') as HTMLInputElement
    const brandNameInput = document.querySelector('input[name="brandName"]') as HTMLInputElement
    const companyCodeInput = document.querySelector('input[name="companyCode"]') as HTMLInputElement
    const statusSelect = document.querySelector('select[name="status"]') as HTMLSelectElement
    const plannerNameInput = document.querySelector('input[name="plannerName"]') as HTMLInputElement
    const plannerEmailInput = document.querySelector('input[name="plannerEmail"]') as HTMLInputElement
    const plannerMobileInput = document.querySelector('input[name="plannerMobile"]') as HTMLInputElement
    
    const brandId = brandIdInput?.value || ''
    const brandName = brandNameInput?.value || ''
    const companyCode = companyCodeInput?.value || ''
    const status = statusSelect?.value as 'Active' | 'Inactive' || 'Active'
    const plannerName = plannerNameInput?.value || ''
    const plannerEmail = plannerEmailInput?.value || ''
    const plannerMobile = plannerMobileInput?.value || ''

    if (!brandId || !brandName || !companyCode) {
      setSnackbar({ open: true, message: 'Please fill all required fields', severity: 'error' })
      return
    }

    if (!editingBrand) {
      // Create new brand
      const newBrand: Brand = {
        id: `brand_${Date.now()}`,
        brandId,
        brandName,
        companyCode,
        plannerName,
        plannerEmail,
        plannerMobile,
        status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setBrands([...brands, newBrand])
      setSnackbar({ open: true, message: 'Brand created successfully!', severity: 'success' })
    } else {
      // Update existing brand
      const updated = brands.map(b => 
        b.id === editingBrand.id ? { 
          ...b, 
          brandId,
          brandName,
          companyCode,
          plannerName,
          plannerEmail,
          plannerMobile,
          status,
          updatedAt: new Date().toISOString()
        } : b
      )
      setBrands(updated)
      setSnackbar({ open: true, message: 'Brand updated successfully!', severity: 'success' })
    }
    handleCloseBrandDialog()
  }

  const handleOpenMappingDialog = (mapping?: BrandMapping) => {
    setEditingMapping(mapping || null)
    setMappingDialogOpen(true)
  }

  const handleCloseMappingDialog = () => {
    setMappingDialogOpen(false)
    setEditingMapping(null)
  }

  const handleSaveMapping = () => {
    // Get form values from the dialog
    const brandSelect = document.querySelector('select[name="brand"]') as HTMLSelectElement
    const partnerSelect = document.querySelector('select[name="partner"]') as HTMLSelectElement
    const storeSelect = document.querySelector('select[name="store"]') as HTMLSelectElement
    const statusSelect = document.querySelector('select[name="mappingStatus"]') as HTMLSelectElement
    
    const brandId = brandSelect?.value || ''
    const partnerId = partnerSelect?.value || ''
    const storeId = storeSelect?.value || ''
    const status = statusSelect?.value as 'Active' | 'Inactive' || 'Active'

    if (!brandId || !partnerId || !storeId) {
      setSnackbar({ open: true, message: 'Please fill all required fields', severity: 'error' })
      return
    }

    const selectedBrand = brands.find(b => b.id === brandId)
    const selectedPartner = partners.find(p => p.id === parseInt(partnerId))
    const selectedStore = selectedPartner?.stores.find(s => s.name === storeId)

    if (!selectedBrand || !selectedPartner || !selectedStore) {
      setSnackbar({ open: true, message: 'Invalid selection', severity: 'error' })
      return
    }

    if (!editingMapping) {
      // Create new mapping
      const newMapping: BrandMapping = {
        id: `mapping_${Date.now()}`,
        brandId: selectedBrand.brandId,
        brandName: selectedBrand.brandName,
        companyCode: selectedBrand.companyCode,
        sisPartnerName: selectedPartner.partnerName,
        storeName: selectedStore.name,
        status,
        createdAt: new Date().toISOString(),
      }
      setBrandMappings([...brandMappings, newMapping])
      setSnackbar({ open: true, message: 'Brand mapping created successfully!', severity: 'success' })
    } else {
      // Update existing mapping
      const updated = brandMappings.map(m => 
        m.id === editingMapping.id ? { 
          ...m, 
          brandId: selectedBrand.brandId,
          brandName: selectedBrand.brandName,
          companyCode: selectedBrand.companyCode,
          sisPartnerName: selectedPartner.partnerName,
          storeName: selectedStore.name,
          status
        } : m
      )
      setBrandMappings(updated)
      setSnackbar({ open: true, message: 'Brand mapping updated successfully!', severity: 'success' })
    }
    handleCloseMappingDialog()
  }

  const renderPartnersTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Partner Management</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadPartnerTemplate}
          >
            Template
          </Button>
          <input
            id="partner-upload-input"
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={handlePartnerFileChange}
          />
          <label htmlFor="partner-upload-input">
            <Button component="span" variant="contained" startIcon={<UploadIcon />}>Upload CSV</Button>
          </label>
          <Button
            variant="text"
            color="inherit"
            startIcon={<ClearIcon />}
            onClick={handleClearImportedPartners}
            disabled={!importedPartners}
          >
            Clear Imported
          </Button>
        </Box>
      </Box>
      
      <TableContainer component={Paper} sx={{ mt: 2, width: '100%', overflow: 'auto' }}>
        <Table sx={{ minWidth: 1200 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600, minWidth: 250 }}>Partner Name</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }} align="center">Submission Format</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 150 }} align="center">Frequency</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">Stores</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 150 }} align="center">Status</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {partners.map((partner) => (
              <React.Fragment key={partner.id}>
                <TableRow hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell sx={{ border: 'none', py: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => setExpandedPartnerId(expandedPartnerId === partner.id ? null : partner.id)}
                        aria-label="expand row"
                        sx={{ 
                          color: 'primary.main',
                          '&:hover': { bgcolor: 'primary.light', color: 'white' }
                        }}
                      >
                        {expandedPartnerId === partner.id ? <ArrowUpIcon /> : <ArrowDownIcon />}
                      </IconButton>
                      
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {partner.partnerName}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center" sx={{ border: 'none', py: 1 }}>
                    <Button
                      variant={partner.dataFormat ? "outlined" : "text"}
                      size="small"
                      onClick={() => handleOpenFormatDialog(undefined, partner)}
                      sx={{ 
                        minWidth: 'fit-content',
                        textTransform: 'none',
                        fontSize: '0.75rem',
                        color: partner.dataFormat ? 'primary.main' : 'text.secondary'
                      }}
                    >
                      {partner.dataFormat || 'Set Format'}
                    </Button>
                  </TableCell>
                  <TableCell align="center" sx={{ border: 'none', py: 1 }}>
                    <Chip 
                      label={partner.submissionFrequency} 
                      color="info" 
                      size="small" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ border: 'none', py: 1 }}>
                    <Chip 
                      label={`${partner.stores.length} store${partner.stores.length !== 1 ? 's' : ''}`} 
                      color="primary" 
                      size="small" 
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ border: 'none', py: 1 }}>
                    <Chip 
                      label={partner.status} 
                      color={partner.status === 'Active' ? 'success' : 'default'}
                      size="small" 
                      variant={partner.status === 'Active' ? 'filled' : 'outlined'}
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ border: 'none', py: 1 }}>
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                      <IconButton 
                        size="small" 
                        onClick={() => handleOpenDialog('Partner', partner)}
                        sx={{ 
                          color: 'primary.main',
                          '&:hover': { bgcolor: 'primary.light', color: 'white' }
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell style={{ paddingBottom: 0, paddingTop: 0, border: 'none' }} colSpan={6}>
                    <Collapse in={expandedPartnerId === partner.id} timeout="auto" unmountOnExit>
                      <Box sx={{ mx: 4, mb: 2, mt: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                            Store Details
                          </Typography>
                          <Button
                            variant="text"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenFormatDialog(undefined, partner)}
                          >
                            Manage Format
                          </Button>
                        </Box>
                        <TableContainer component={Paper} variant="outlined" sx={{ bgcolor: 'grey.25' }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow sx={{ bgcolor: 'grey.100' }}>
                                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Store Name</TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }} align="center">City</TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }} align="center">Location</TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }} align="center">SAP Code</TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }} align="center">Mobile</TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }} align="center">Email</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {partner.stores.map((s, i) => (
                                <TableRow key={i} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                  <TableCell sx={{ fontWeight: 500 }}>{s.name}</TableCell>
                                  <TableCell align="center">{s.city}</TableCell>
                                  <TableCell align="center">{s.location}</TableCell>
                                  <TableCell align="center" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                    {s.sapCustomerCode}
                                  </TableCell>
                                  <TableCell align="center" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                    {s.mobile}
                                  </TableCell>
                                  <TableCell align="center" sx={{ fontSize: '0.85rem' }}>
                                    {s.email}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )

  const renderProductsTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Item Master</Typography>
      </Box>
      
      <TableContainer component={Paper} sx={{ mt: 2, width: '100%', overflow: 'auto' }}>
        <Table sx={{ minWidth: 1600 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600, minWidth: 160 }} align="center">Article Code</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 160 }} align="center">EAN Code</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Brand ID</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }}>Brand Desc</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">ALU</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">Style Code</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 140 }} align="center">Section</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 140 }} align="center">Category</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 260 }}>Style Description</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">Season</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">Gender</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="right">SAP MRP</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">HSN Code</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">GST Rate</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="right">LC Value</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell align="center" sx={{ fontFamily: 'monospace' }}>{item.articleCode}</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'monospace' }}>{item.eanCode}</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'monospace' }}>{item.brandId}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{item.brandDesc}</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'monospace' }}>{item.alu || '-'}</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'monospace' }}>{item.styleCode}</TableCell>
                <TableCell align="center">{item.section}</TableCell>
                <TableCell align="center">{item.category}</TableCell>
                <TableCell>{item.styleDescription}</TableCell>
                <TableCell align="center">{item.season}</TableCell>
                <TableCell align="center">{item.gender}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>₹{item.sapMrp}</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'monospace' }}>{item.hsnCode}</TableCell>
                <TableCell align="center">{item.gstRate}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>₹{item.lcValue}</TableCell>
                <TableCell align="center">
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <Select
                      value={item.status}
                      onChange={(e) =>
                        setItems((prev) => prev.map((r) => (r.id === item.id ? { ...r, status: e.target.value as 'Active' | 'Inactive' } : r)))
                      }
                    >
                      <MenuItem value="Active">Active</MenuItem>
                      <MenuItem value="Inactive">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )

  

  const renderDataFormatTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Master Data Format Configuration</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog('DataFormat')}
        >
          Add Column
        </Button>
      </Box>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        This configuration defines the final data format to which all incoming data files will be transformed. 
        Each column represents a field that will be present in the standardized output.
      </Alert>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="primary.main">
                {masterDataFormat.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Columns
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="error.main">
                {masterDataFormat.filter(col => col.required).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Required Fields
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="success.main">
                {masterDataFormat.filter(col => col.status === 'Active').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active Columns
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="info.main">
                {new Set(masterDataFormat.map(col => col.dataType)).size}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Data Types
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <TableContainer component={Paper} sx={{ mt: 2, width: '100%', overflow: 'auto' }}>
        <Table size="small" sx={{ minWidth: 1400 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }}>Column Name</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">Data Type</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Required</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }} align="center">Sample Data 1</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }} align="center">Sample Data 2</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Status</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {masterDataFormat.map((column) => (
              <TableRow key={column.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium" sx={{ color: 'text.primary' }}>
                    {column.columnName}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Chip 
                    label={column.dataType} 
                    color={getDataTypeColor(column.dataType)}
                    size="small"
                    variant="outlined"
                    sx={{ 
                      fontWeight: 500,
                      minWidth: '70px'
                    }}
                  />
                </TableCell>
                <TableCell align="center">
                  <Chip 
                    label={column.required ? 'Required' : 'Optional'} 
                    color={column.required ? 'error' : 'default'}
                    size="small"
                    variant={column.required ? 'filled' : 'outlined'}
                    sx={{ 
                      fontWeight: 500,
                      minWidth: '80px'
                    }}
                  />
                </TableCell>
                <TableCell align="center">
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontFamily: 'monospace', 
                      fontSize: '0.85rem',
                      bgcolor: column.sampleData1 ? 'grey.100' : 'transparent',
                      px: column.sampleData1 ? 1 : 0,
                      py: column.sampleData1 ? 0.5 : 0,
                      borderRadius: 1,
                      color: column.sampleData1 ? 'text.primary' : 'text.disabled'
                    }}
                  >
                    {column.sampleData1 || '-'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontFamily: 'monospace', 
                      fontSize: '0.85rem',
                      bgcolor: column.sampleData2 ? 'grey.100' : 'transparent',
                      px: column.sampleData2 ? 1 : 0,
                      py: column.sampleData2 ? 0.5 : 0,
                      borderRadius: 1,
                      color: column.sampleData2 ? 'text.primary' : 'text.disabled'
                    }}
                  >
                    {column.sampleData2 || '-'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Chip 
                    label={column.status} 
                    color={column.status === 'Active' ? 'success' : 'default'}
                    size="small"
                    variant={column.status === 'Active' ? 'filled' : 'outlined'}
                  />
                </TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                    <IconButton 
                      size="small" 
                      onClick={() => handleOpenDialog('DataFormat', column)}
                      sx={{ 
                        color: 'primary.main',
                        '&:hover': { bgcolor: 'primary.light', color: 'white' }
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      onClick={() => handleDelete(column.id)}
                      sx={{ 
                        color: 'error.main',
                        '&:hover': { bgcolor: 'error.light', color: 'white' }
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )

  const renderBrandManagementTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Brand Management</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadBrandTemplate}
          >
            Template
          </Button>
          <input
            id="brand-upload-input"
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={handleBrandFileChange}
          />
          <label htmlFor="brand-upload-input">
            <Button component="span" variant="contained" startIcon={<UploadIcon />}>Upload CSV</Button>
          </label>
          <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenBrandDialog()}
          >
            Add Brand
          </Button>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenMappingDialog()}
          >
            Create Mapping
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="primary.main">
                {brands.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Brands
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="success.main">
                {brands.filter(b => b.status === 'Active').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active Brands
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="info.main">
                {brandMappings.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Brand Mappings
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="warning.main">
                {new Set(brands.map(b => b.companyCode)).size}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Company Codes
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Brands Table */}
      <Typography variant="h6" sx={{ mt: 4, mb: 2, color: 'primary.main' }}>
        Brand Master Data
      </Typography>
      <TableContainer component={Paper} sx={{ mb: 4, width: '100%', overflow: 'auto' }}>
        <Table sx={{ minWidth: 1000 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }}>Brand ID</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }}>Brand Name</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 150 }} align="center">Company Code</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 180 }}>Planner Name</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 220 }}>Planner Email</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 160 }}>Planner Mobile</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Status</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 150 }} align="center">Created</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {brands.map((brand) => (
              <TableRow key={brand.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell sx={{ fontWeight: 500, fontFamily: 'monospace' }}>{brand.brandId}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{brand.brandName}</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'monospace', fontWeight: 500 }}>
                  {brand.companyCode}
                </TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{brand.plannerName || '-'}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{brand.plannerEmail || '-'}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{brand.plannerMobile || '-'}</TableCell>
                <TableCell align="center">
                  <Chip 
                    label={brand.status} 
                    color={brand.status === 'Active' ? 'success' : 'default'}
                    size="small"
                    variant={brand.status === 'Active' ? 'filled' : 'outlined'}
                  />
                </TableCell>
                <TableCell align="center" sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
                  {new Date(brand.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                    <IconButton 
                      size="small" 
                      onClick={() => handleOpenBrandDialog(brand)}
                      sx={{ 
                        color: 'primary.main',
                        '&:hover': { bgcolor: 'primary.light', color: 'white' }
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      onClick={() => handleDelete(brand.id)}
                      sx={{ 
                        color: 'error.main',
                        '&:hover': { bgcolor: 'error.light', color: 'white' }
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Brand Mappings Table */}
      <Typography variant="h6" sx={{ mt: 4, mb: 2, color: 'secondary.main' }}>
        Brand to Partner/Store Mappings
      </Typography>
      <TableContainer component={Paper} sx={{ width: '100%', overflow: 'auto' }}>
        <Table sx={{ minWidth: 1200 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }}>Brand ID</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 150 }}>Brand Name</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 120 }} align="center">Company Code</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }}>SIS Partner</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 200 }}>Store Name</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Status</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 100 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {brandMappings.map((mapping) => (
              <TableRow key={mapping.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell sx={{ fontWeight: 500, fontFamily: 'monospace' }}>{mapping.brandId}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{mapping.brandName}</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'monospace', fontWeight: 500 }}>
                  {mapping.companyCode}
                </TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{mapping.sisPartnerName}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{mapping.storeName}</TableCell>
                <TableCell align="center">
                  <Chip 
                    label={mapping.status} 
                    color={mapping.status === 'Active' ? 'success' : 'default'}
                    size="small"
                    variant={mapping.status === 'Active' ? 'filled' : 'outlined'}
                  />
                </TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                    <IconButton 
                      size="small" 
                      onClick={() => handleOpenMappingDialog(mapping)}
                      sx={{ 
                        color: 'primary.main',
                        '&:hover': { bgcolor: 'primary.light', color: 'white' }
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      onClick={() => handleDelete(mapping.id)}
                      sx={{ 
                        color: 'error.main',
                        '&:hover': { bgcolor: 'error.light', color: 'white' }
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )

  const renderDialog = () => {
    const isEdit = !!editingItem
    const title = `${isEdit ? 'Edit' : 'Add'} ${dialogType}`

    return (
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {dialogType === 'Partner' && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="SIS Partner Name"
                    defaultValue={editingItem?.partnerName || ''}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Contact"
                    defaultValue={editingItem?.contact || ''}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Submission Format"
                    defaultValue={editingItem?.dataFormat || 'Standard v1'}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Submission Frequency</InputLabel>
                    <Select defaultValue={editingItem?.submissionFrequency || 'Weekly'} label="Submission Frequency">
                      <MenuItem value="Daily">Daily</MenuItem>
                      <MenuItem value="Weekly">Weekly</MenuItem>
                      <MenuItem value="Monthly">Monthly</MenuItem>
                      <MenuItem value="Quarterly">Quarterly</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            )}

            {dialogType === 'Product' && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Alert severity="info">Item Master is read-only. Only status can be changed.</Alert>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select defaultValue={editingItem?.status || 'Active'} label="Status">
                      <MenuItem value="Active">Active</MenuItem>
                      <MenuItem value="Inactive">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            )}

            {dialogType === 'Category' && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Category Name"
                    defaultValue={editingItem?.name || ''}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    multiline
                    rows={3}
                    defaultValue={editingItem?.description || ''}
                  />
                </Grid>
              </Grid>
            )}

            {dialogType === 'City' && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="City Name"
                    defaultValue={editingItem?.name || ''}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="State"
                    defaultValue={editingItem?.state || ''}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Country"
                    defaultValue={editingItem?.country || ''}
                  />
                </Grid>
              </Grid>
            )}

            {dialogType === 'DataFormat' && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Column Name"
                    defaultValue={editingItem?.columnName || ''}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Data Type</InputLabel>
                    <Select defaultValue={editingItem?.dataType || 'Text'} label="Data Type">
                      <MenuItem value="Text">Text</MenuItem>
                      <MenuItem value="Numeric">Numeric</MenuItem>
                      <MenuItem value="Date">Date</MenuItem>
                      <MenuItem value="Currency">Currency</MenuItem>
                      <MenuItem value="Percentage">Percentage</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Required</InputLabel>
                    <Select defaultValue={editingItem?.required || false} label="Required">
                      <MenuItem value="true">Required</MenuItem>
                      <MenuItem value="false">Optional</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sample Data 1"
                    defaultValue={editingItem?.sampleData1 || ''}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sample Data 2"
                    defaultValue={editingItem?.sampleData2 || ''}
                  />
                </Grid>
              </Grid>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    )
  }

  return (
    <PageLayout
      header={{
        title: "SIS Admin",
        subtitle: "Master data management and system configuration"
      }}
    >

      <Card sx={{ width: '100%' }}>
        <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="admin tabs">
              <Tab 
                icon={<PeopleIcon />} 
                label="Partners" 
                iconPosition="start"
              />
              <Tab 
                icon={<InventoryIcon />} 
                label="Item Master" 
                iconPosition="start"
              />
              
              <Tab 
                icon={<TableChartIcon />} 
                label="Data Format" 
                iconPosition="start"
              />
              <Tab 
                icon={<BrandingIcon />} 
                label="Brand Management" 
                iconPosition="start"
              />
              <Tab 
                icon={<MappingIcon />} 
                label="Field Mapping" 
                iconPosition="start"
              />

            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            {renderPartnersTab()}
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            {renderProductsTab()}
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            {renderDataFormatTab()}
          </TabPanel>
          <TabPanel value={tabValue} index={3}>
            {renderBrandManagementTab()}
          </TabPanel>
          <TabPanel value={tabValue} index={4}>
            {renderFieldMappingTab()}
          </TabPanel>

        </CardContent>
      </Card>

      {renderDialog()}

      {/* Submission Format Creation/Editing Dialog */}
      <Dialog open={formatDialogOpen} onClose={handleCloseFormatDialog} maxWidth="xl" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BusinessIcon color="primary" />
            {editingFormat ? 'Edit Submission Format' : 'Create New Submission Format'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>What is a Submission Format?</strong> It defines the exact structure that SIS Partners must follow 
                when submitting data files. Each column specifies the field name, data type, and whether it's required.
              </Typography>
            </Alert>
            
            <Grid container spacing={3}>
              {/* Basic Format Information */}
              <Grid item xs={12} md={5}>
                <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
                  Format Details
                </Typography>
                <TextField
                  fullWidth
                  label="Format Name"
                  placeholder="e.g., Sales Data Format v2.1"
                  defaultValue={editingFormat?.name || ''}
                  sx={{ mb: 2 }}
                  helperText="Give your format a clear, descriptive name"
                />
                <TextField
                  fullWidth
                  label="Description"
                  placeholder="Describe the purpose and usage of this format"
                  multiline
                  rows={3}
                  defaultValue={editingFormat?.description || ''}
                  sx={{ mb: 2 }}
                  helperText="Explain when and how partners should use this format"
                />
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Assign to SIS Partner</InputLabel>
                  <Select 
                    label="Assign to SIS Partner" 
                    defaultValue={editingFormat?.partnerId || selectedPartnerForFormat?.id || ''}
                  >
                    <MenuItem value="">Select Partner</MenuItem>
                    {partners.map((partner) => (
                      <MenuItem key={partner.id} value={partner.id}>
                        {partner.partnerName}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>
                    {selectedPartnerForFormat ? `Pre-selected: ${selectedPartnerForFormat.partnerName}` : 'Choose which partner will use this format'}
                  </FormHelperText>
                </FormControl>
              </Grid>

              {/* Column Management */}
              <Grid item xs={12} md={7}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ color: 'primary.main' }}>
                    Format Columns ({formatColumns.length})
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={addFormatColumn}
                    sx={{ textTransform: 'none' }}
                  >
                    Add Column
                  </Button>
                </Box>
                
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Column Setup:</strong> Define the exact structure partners must follow. 
                    Each column becomes a required header in their CSV files.
                  </Typography>
                </Alert>

                {formatColumns.length === 0 ? (
                  <Card sx={{ textAlign: 'center', py: 6, bgcolor: 'grey.50' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No columns defined yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Start by adding the first column that partners must include in their data files
                    </Typography>
                    <Button
                      variant="contained"
                      size="medium"
                      startIcon={<AddIcon />}
                      onClick={addFormatColumn}
                    >
                      Add First Column
                    </Button>
                  </Card>
                ) : (
                  <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                    {formatColumns.map((column, index) => (
                      <Card key={column.id} sx={{ mb: 2, p: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="subtitle2" color="primary.main">
                            Column {index + 1}
                          </Typography>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => removeFormatColumn(index)}
                            disabled={formatColumns.length === 1}
                            sx={{ 
                              '&:hover': { bgcolor: 'error.light', color: 'white' }
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                        
                        <Grid container spacing={2} alignItems="flex-start">
                          <Grid item xs={12} sm={4}>
                            <TextField
                              fullWidth
                              size="small"
                              label="Column Name *"
                              placeholder="e.g., Product Code, Sales Amount"
                              value={column.columnName}
                              onChange={(e) => updateFormatColumn(index, 'columnName', e.target.value)}
                              helperText="This becomes the CSV header"
                              required
                            />
                          </Grid>
                          <Grid item xs={12} sm={3}>
                            <FormControl fullWidth size="small">
                              <InputLabel>Data Type *</InputLabel>
                              <Select
                                value={column.dataType}
                                label="Data Type *"
                                onChange={(e) => updateFormatColumn(index, 'dataType', e.target.value)}
                              >
                                <MenuItem value="Text">Text</MenuItem>
                                <MenuItem value="Numeric">Numeric</MenuItem>
                                <MenuItem value="Date">Date</MenuItem>
                                <MenuItem value="Currency">Currency</MenuItem>
                                <MenuItem value="Percentage">Percentage</MenuItem>
                                <MenuItem value="Boolean">Boolean</MenuItem>
                                <MenuItem value="Email">Email</MenuItem>
                                <MenuItem value="Phone">Phone</MenuItem>
                              </Select>
                              <FormHelperText>How to validate the data</FormHelperText>
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} sm={3}>
                            <FormControl fullWidth size="small">
                              <InputLabel>Required *</InputLabel>
                              <Select
                                value={column.isMandatory}
                                label="Required *"
                                onChange={(e) => updateFormatColumn(index, 'isMandatory', e.target.value)}
                              >
                                <MenuItem value="true">
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Chip label="Mandatory" size="small" color="error" />
                                  </Box>
                                </MenuItem>
                                <MenuItem value="false">
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Chip label="Optional" size="small" color="default" />
                                  </Box>
                                </MenuItem>
                              </Select>
                              <FormHelperText>Partners must provide this data</FormHelperText>
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} sm={2}>
                            <TextField
                              fullWidth
                              size="small"
                              label="Sample Value"
                              placeholder="Example data"
                              value={column.sampleValue}
                              onChange={(e) => updateFormatColumn(index, 'sampleValue', e.target.value)}
                              helperText="For guidance"
                            />
                          </Grid>
                        </Grid>
                        
                        <TextField
                          fullWidth
                          size="small"
                          label="Description (Optional)"
                          placeholder="Column description or validation notes"
                          value={column.description}
                          onChange={(e) => updateFormatColumn(index, 'description', e.target.value)}
                          sx={{ mt: 2 }}
                          helperText="Help partners understand what this field is for"
                        />
                      </Card>
                    ))}
                  </Box>
                )}
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseFormatDialog}>Cancel</Button>
          <Button 
            onClick={handleSaveFormat} 
            variant="contained"
            disabled={formatColumns.length === 0}
          >
            {editingFormat ? 'Update Format' : 'Create Format'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Partner upload preview dialog */}
      <Dialog open={partnerPreviewOpen} onClose={() => setPartnerPreviewOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Preview Partner Upload {uploadedFileName ? `- ${uploadedFileName}` : ''}</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            The uploaded file must contain the following headers: {requiredPartnerHeaders.join(', ')}
          </Alert>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>SIS Partner Name</TableCell>
                  <TableCell>Store Name</TableCell>
                  <TableCell>City</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>SAP Customer Code</TableCell>
                  <TableCell>Mobile</TableCell>
                  <TableCell>Email</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {partnerPreview.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{row['SIS Partner Name']}</TableCell>
                    <TableCell>{row['Store Name']}</TableCell>
                    <TableCell>{row['City']}</TableCell>
                    <TableCell>{row['Location']}</TableCell>
                    <TableCell>{row['SAP Customer Code']}</TableCell>
                    <TableCell>{row['Mobile']}</TableCell>
                    <TableCell>{row['Email']}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPartnerPreviewOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmPartnerImport} variant="contained">Import</Button>
        </DialogActions>
      </Dialog>

      {/* Brand upload preview dialog */}
      <Dialog open={brandPreviewOpen} onClose={() => setBrandPreviewOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Preview Brand Upload {uploadedBrandFileName ? `- ${uploadedBrandFileName}` : ''}</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            The uploaded file must contain the following headers: {requiredBrandHeaders.join(', ')}
          </Alert>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Brand ID</TableCell>
                  <TableCell>Brand Name</TableCell>
                  <TableCell>Company Code</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {brandPreview.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{row['Brand ID']}</TableCell>
                    <TableCell>{row['Brand Name']}</TableCell>
                    <TableCell>{row['Company Code']}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBrandPreviewOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmBrandImport} variant="contained">Import</Button>
        </DialogActions>
      </Dialog>

      {/* Brand Creation/Editing Dialog */}
      <Dialog open={brandDialogOpen} onClose={handleCloseBrandDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BrandingIcon color="primary" />
            {editingBrand ? 'Edit Brand' : 'Create New Brand'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="brandId"
                  label="Brand ID *"
                  placeholder="e.g., BR001"
                  defaultValue={editingBrand?.brandId || ''}
                  helperText="Unique identifier for the brand"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="brandName"
                  label="Brand Name *"
                  placeholder="e.g., Nike"
                  defaultValue={editingBrand?.brandName || ''}
                  helperText="Full name of the brand"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="companyCode"
                  label="Company Code *"
                  placeholder="e.g., 9030"
                  defaultValue={editingBrand?.companyCode || ''}
                  helperText="Company identifier code"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="plannerName"
                  label="Planner Name"
                  placeholder="e.g., Jane Doe"
                  defaultValue={editingBrand?.plannerName || ''}
                  helperText="Person responsible for this brand"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="plannerEmail"
                  label="Planner Email"
                  type="email"
                  placeholder="planner@example.com"
                  defaultValue={editingBrand?.plannerEmail || ''}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="plannerMobile"
                  label="Planner Mobile"
                  placeholder="+91-90000-00000"
                  defaultValue={editingBrand?.plannerMobile || ''}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select name="status" label="Status" defaultValue={editingBrand?.status || 'Active'}>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                  </Select>
                  <FormHelperText>Brand availability status</FormHelperText>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseBrandDialog}>Cancel</Button>
          <Button onClick={handleSaveBrand} variant="contained">
            {editingBrand ? 'Update Brand' : 'Create Brand'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Brand Mapping Creation/Editing Dialog */}
      <Dialog open={mappingDialogOpen} onClose={handleCloseMappingDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BusinessIcon color="primary" />
            {editingMapping ? 'Edit Brand Mapping' : 'Create New Brand Mapping'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>Brand Mapping:</strong> Create a relationship between a brand and a specific SIS Partner store. 
                This mapping will be used to validate and process data submissions.
              </Typography>
            </Alert>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Brand *</InputLabel>
                  <Select name="brand" label="Brand *" defaultValue={editingMapping?.brandId || ''}>
                    <MenuItem value="">Select Brand</MenuItem>
                    {brands.map((brand) => (
                      <MenuItem key={brand.id} value={brand.id}>
                        {brand.brandId} - {brand.brandName}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>Choose the brand to map</FormHelperText>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>SIS Partner *</InputLabel>
                  <Select name="partner" label="SIS Partner *" defaultValue={editingMapping?.sisPartnerName || ''}>
                    <MenuItem value="">Select Partner</MenuItem>
                    {partners.map((partner) => (
                      <MenuItem key={partner.id} value={partner.id}>
                        {partner.partnerName}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>Choose the SIS Partner</FormHelperText>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Store *</InputLabel>
                  <Select name="store" label="Store *" defaultValue={editingMapping?.storeName || ''}>
                    <MenuItem value="">Select Store</MenuItem>
                    {partners.flatMap(partner => 
                      partner.stores.map(store => ({
                        partnerId: partner.id,
                        partnerName: partner.partnerName,
                        storeName: store.name
                      }))
                    ).map((item, idx) => (
                      <MenuItem key={idx} value={item.storeName}>
                        {item.partnerName} - {item.storeName}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>Choose the specific store</FormHelperText>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select name="mappingStatus" label="Status" defaultValue={editingMapping?.status || 'Active'}>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                  </Select>
                  <FormHelperText>Mapping availability status</FormHelperText>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseMappingDialog}>Cancel</Button>
          <Button onClick={handleSaveMapping} variant="contained">
            {editingMapping ? 'Update Mapping' : 'Create Mapping'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageLayout>
  )
}

export default SISAdmin 