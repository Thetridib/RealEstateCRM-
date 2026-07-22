export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'AGENT' | 'STAFF'
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'SITE_VISIT_SCHEDULED' | 'NEGOTIATION' | 'CONVERTED' | 'LOST'
export type CustomerType = 'BUYER' | 'SELLER' | 'BOTH'
export type PropertyStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD'
export type PropertyType = 'APARTMENT' | 'VILLA' | 'HOUSE' | 'COMMERCIAL' | 'LAND' | 'PENTHOUSE' | 'STUDIO'
export type DealStage = 'INQUIRY' | 'QUALIFICATION' | 'PROPERTY_VISIT' | 'OFFER' | 'NEGOTIATION' | 'BOOKING' | 'CLOSED_WON' | 'CLOSED_LOST'
export type SiteVisitStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  avatar?: string
  role: UserRole
}

export interface Organization {
  id: string
  name: string
}

export interface AuthResponse {
  token: string
  user: User
  organization: Organization
}

export interface Lead {
  id: string
  name: string
  email?: string
  phone?: string
  budget?: number
  preferredLocation?: string
  propertyType?: PropertyType
  source?: string
  leadScore?: number
  buyingProbability?: number
  status: LeadStatus
  notes?: string
  lastContactedAt?: string
  convertedAt?: string
  ownerId?: string
  assignedTo?: Pick<User, 'id' | 'name' | 'email' | 'avatar'>
  customer?: Pick<Customer, 'id' | 'name'>
  _count?: { tasks: number; activities: number }
  createdAt: string
  updatedAt: string
}

export interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
  customerType: CustomerType
  budget?: number
  requirements?: string
  preferredLocation?: string
  timeline?: string
  leadId?: string
  lead?: Lead
  deals?: Deal[]
  siteVisits?: SiteVisit[]
  _count?: { deals: number; siteVisits: number }
  createdAt: string
}

export interface Property {
  id: string
  name: string
  description?: string
  images: string[]
  address?: string
  location?: string
  price: number
  propertyType: PropertyType
  bedrooms?: number
  bathrooms?: number
  area?: number
  amenities: string[]
  status: PropertyStatus
  ownerName?: string
  ownerPhone?: string
  ownerEmail?: string
  _count?: { deals: number }
  createdAt: string
}

export interface Deal {
  id: string
  stage: DealStage
  value?: number
  probability?: number
  expectedCloseDate?: string
  closingDate?: string
  notes?: string
  customerId: string
  propertyId?: string
  ownerId?: string
  customer: Pick<Customer, 'id' | 'name' | 'email' | 'phone'>
  property?: Pick<Property, 'id' | 'name' | 'price'>
  owner?: Pick<User, 'id' | 'name' | 'avatar'>
  createdAt: string
  updatedAt: string
}

export interface SiteVisit {
  id: string
  dateTime: string
  status: SiteVisitStatus
  notes?: string
  feedback?: string
  customerId: string
  propertyId: string
  agentId?: string
  customer: Pick<Customer, 'id' | 'name' | 'phone'>
  property: Pick<Property, 'id' | 'name' | 'address'>
  agent?: Pick<User, 'id' | 'name' | 'avatar'>
}

export interface Task {
  id: string
  title: string
  description?: string
  priority: TaskPriority
  status: TaskStatus
  dueDate?: string
  completedAt?: string
  leadId?: string
  assigneeId?: string
  assignee?: Pick<User, 'id' | 'name' | 'avatar'>
  lead?: Pick<Lead, 'id' | 'name'>
  createdAt: string
}

export interface DashboardStats {
  totalLeads: number
  newLeads: number
  activeDeals: number
  availableProperties: number
  totalCustomers: number
  upcomingVisits: number
  todayVisits: number
  recentLeads: number
  revenuePipeline: number
  totalPipelineValue: number
}

export interface DashboardCharts {
  leadsByStatus: { status: LeadStatus; _count: number }[]
  dealsByStage: { stage: DealStage; _count: number; _sum: { value: number | null } }[]
  monthlyLeads: number
  monthlyRevenue: { value: number | null; closingDate: string }[]
  recentActivities: Activity[]
}

export interface Activity {
  id: string
  type: string
  description: string
  userId?: string
  user?: Pick<User, 'name' | 'avatar'>
  createdAt: string
}

export interface PaginatedResponse<T> {
  total: number
  page: number
  limit: number
}
