import 'dotenv/config'
import { PrismaClient, LeadStatus, PropertyType, PropertyStatus, DealStage, CustomerType, SiteVisitStatus, TaskPriority, TaskStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const existingOrg = await prisma.organization.findFirst({ where: { name: 'Demo Real Estate Co.' } })
  if (existingOrg) {
    console.log('Demo data already exists. Clearing...')
    await prisma.aIRecommendation.deleteMany()
    await prisma.message.deleteMany()
    await prisma.notification.deleteMany()
    await prisma.activity.deleteMany()
    await prisma.task.deleteMany()
    await prisma.siteVisit.deleteMany()
    await prisma.deal.deleteMany()
    await prisma.property.deleteMany()
    await prisma.customer.deleteMany()
    await prisma.lead.deleteMany()
    await prisma.user.deleteMany()
    await prisma.organization.deleteMany()
  }

  const org = await prisma.organization.create({
    data: {
      name: 'Demo Real Estate Co.',
      email: 'info@demore.com',
      phone: '+1-555-0100',
      address: '123 Business Ave, Suite 100, New York, NY 10001',
      website: 'https://demore.com',
    },
  })

  const password = await bcrypt.hash('password123', 12)

  const agents = await Promise.all([
    prisma.user.create({ data: { email: 'admin@demo.com', password, name: 'Sarah Johnson', role: 'ADMIN', phone: '+1-555-0101', organizationId: org.id } }),
    prisma.user.create({ data: { email: 'agent1@demo.com', password, name: 'Michael Chen', role: 'AGENT', phone: '+1-555-0102', organizationId: org.id } }),
    prisma.user.create({ data: { email: 'agent2@demo.com', password, name: 'Emily Rodriguez', role: 'AGENT', phone: '+1-555-0103', organizationId: org.id } }),
    prisma.user.create({ data: { email: 'agent3@demo.com', password, name: 'David Kim', role: 'AGENT', phone: '+1-555-0104', organizationId: org.id } }),
    prisma.user.create({ data: { email: 'staff@demo.com', password, name: 'Lisa Thompson', role: 'STAFF', phone: '+1-555-0105', organizationId: org.id } }),
  ])

  console.log(`Created organization ${org.name} with ${agents.length} users`)

  const leadData = [
    { name: 'Rajesh Sharma', email: 'rajesh.s@email.com', phone: '+1-555-1001', budget: 850000, preferredLocation: 'Downtown', propertyType: 'APARTMENT' as PropertyType, source: 'Website', status: 'NEW' as LeadStatus, ownerId: agents[1].id },
    { name: 'Priya Patel', email: 'priya.p@email.com', phone: '+1-555-1002', budget: 1200000, preferredLocation: 'Suburbs', propertyType: 'VILLA' as PropertyType, source: 'Referral', status: 'CONTACTED' as LeadStatus, ownerId: agents[2].id },
    { name: 'Amit Kumar', email: 'amit.k@email.com', phone: '+1-555-1003', budget: 550000, preferredLocation: 'East Side', propertyType: 'APARTMENT' as PropertyType, source: 'Instagram', status: 'QUALIFIED' as LeadStatus, ownerId: agents[1].id },
    { name: 'Ananya Singh', email: 'ananya.s@email.com', phone: '+1-555-1004', budget: 2000000, preferredLocation: 'Waterfront', propertyType: 'PENTHOUSE' as PropertyType, source: 'Website', status: 'SITE_VISIT_SCHEDULED' as LeadStatus, ownerId: agents[3].id },
    { name: 'Vikram Mehta', email: 'vikram.m@email.com', phone: '+1-555-1005', budget: 750000, preferredLocation: 'Midtown', propertyType: 'APARTMENT' as PropertyType, source: 'Realtor.com', status: 'NEGOTIATION' as LeadStatus, ownerId: agents[2].id },
    { name: 'Neha Gupta', email: 'neha.g@email.com', phone: '+1-555-1006', budget: 950000, preferredLocation: 'Green Park', propertyType: 'HOUSE' as PropertyType, source: 'Facebook', status: 'NEW' as LeadStatus, ownerId: agents[1].id },
    { name: 'Arun Joshi', email: 'arun.j@email.com', phone: '+1-555-1007', budget: 1500000, preferredLocation: 'Hilltop', propertyType: 'VILLA' as PropertyType, source: 'Referral', status: 'CONTACTED' as LeadStatus, ownerId: agents[3].id },
    { name: 'Deepa Nair', email: 'deepa.n@email.com', phone: '+1-555-1008', budget: 400000, preferredLocation: 'West End', propertyType: 'STUDIO' as PropertyType, source: 'Website', status: 'QUALIFIED' as LeadStatus, ownerId: agents[2].id },
    { name: 'Rohit Desai', email: 'rohit.d@email.com', phone: '+1-555-1009', budget: 3200000, preferredLocation: 'Beverly Hills', propertyType: 'PENTHOUSE' as PropertyType, source: 'LinkedIn', status: 'SITE_VISIT_SCHEDULED' as LeadStatus, ownerId: agents[1].id },
    { name: 'Kavita Reddy', email: 'kavita.r@email.com', phone: '+1-555-1010', budget: 600000, preferredLocation: 'Lakeview', propertyType: 'APARTMENT' as PropertyType, source: 'Instagram', status: 'NEW' as LeadStatus, ownerId: agents[3].id },
    { name: 'Suresh Verma', email: 'suresh.v@email.com', phone: '+1-555-1011', budget: 1100000, preferredLocation: 'Palo Alto', propertyType: 'HOUSE' as PropertyType, source: 'Website', status: 'CONTACTED' as LeadStatus, ownerId: agents[1].id },
    { name: 'Meera Iyer', email: 'meera.i@email.com', phone: '+1-555-1012', budget: 780000, preferredLocation: 'Mountain View', propertyType: 'APARTMENT' as PropertyType, source: 'Realtor.com', status: 'NEGOTIATION' as LeadStatus, ownerId: agents[2].id },
    { name: 'Karan Malhotra', email: 'karan.m@email.com', phone: '+1-555-1013', budget: 5000000, preferredLocation: 'Manhattan', propertyType: 'COMMERCIAL' as PropertyType, source: 'Referral', status: 'QUALIFIED' as LeadStatus, ownerId: agents[3].id },
    { name: 'Pooja Saxena', email: 'pooja.s@email.com', phone: '+1-555-1014', budget: 450000, preferredLocation: 'Brooklyn', propertyType: 'STUDIO' as PropertyType, source: 'Facebook', status: 'NEW' as LeadStatus, ownerId: agents[1].id },
    { name: 'Vivek Agarwal', email: 'vivek.a@email.com', phone: '+1-555-1015', budget: 1750000, preferredLocation: 'Santa Monica', propertyType: 'VILLA' as PropertyType, source: 'Website', status: 'SITE_VISIT_SCHEDULED' as LeadStatus, ownerId: agents[2].id },
    { name: 'Ritu Jain', email: 'ritu.j@email.com', phone: '+1-555-1016', budget: 620000, preferredLocation: 'Austin', propertyType: 'APARTMENT' as PropertyType, source: 'Instagram', status: 'CONTACTED' as LeadStatus, ownerId: agents[3].id },
    { name: 'Sanjay Kapoor', email: 'sanjay.k@email.com', phone: '+1-555-1017', budget: 2100000, preferredLocation: 'Seattle', propertyType: 'HOUSE' as PropertyType, source: 'LinkedIn', status: 'QUALIFIED' as LeadStatus, ownerId: agents[1].id },
    { name: 'Anita Bhatia', email: 'anita.b@email.com', phone: '+1-555-1018', budget: 350000, preferredLocation: 'Denver', propertyType: 'LAND' as PropertyType, source: 'Realtor.com', status: 'NEW' as LeadStatus, ownerId: agents[2].id },
    { name: 'Rahul Gandhi', email: 'rahul.g@email.com', phone: '+1-555-1019', budget: 900000, preferredLocation: 'Chicago', propertyType: 'APARTMENT' as PropertyType, source: 'Website', status: 'LOST' as LeadStatus, ownerId: agents[3].id },
    { name: 'Sunita Williams', email: 'sunita.w@email.com', phone: '+1-555-1020', budget: 1400000, preferredLocation: 'San Francisco', propertyType: 'VILLA' as PropertyType, source: 'Referral', status: 'CONVERTED' as LeadStatus, ownerId: agents[1].id },
  ]

  const leads = await Promise.all(
    leadData.map(l => prisma.lead.create({
      data: {
        ...l,
        organizationId: org.id,
        leadScore: Math.floor(Math.random() * 100),
        buyingProbability: Math.random() * 100,
        notes: `Interested in ${l.propertyType.toLowerCase()} properties in ${l.preferredLocation}`,
        lastContactedAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000),
      },
    }))
  )
  console.log(`Created ${leads.length} leads`)

  const propertyData = [
    { name: 'Skyline Apartment', description: 'Modern 2BHK apartment with stunning city views', images: [], address: '100 Skyline Dr, Downtown', location: 'Downtown', price: 550000, propertyType: 'APARTMENT' as PropertyType, bedrooms: 2, bathrooms: 2, area: 1200, amenities: ['Parking', 'Gym', 'Pool', 'Security'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Green Valley Villa', description: 'Spacious 4BHK villa with garden and pool', images: [], address: '50 Green Valley Rd, Suburbs', location: 'Suburbs', price: 1200000, propertyType: 'VILLA' as PropertyType, bedrooms: 4, bathrooms: 3, area: 3500, amenities: ['Garden', 'Pool', 'Garage', 'Security'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Harbor View Penthouse', description: 'Luxurious penthouse with panoramic harbor views', images: [], address: '1 Harbor Blvd, Waterfront', location: 'Waterfront', price: 2500000, propertyType: 'PENTHOUSE' as PropertyType, bedrooms: 3, bathrooms: 3, area: 2800, amenities: ['Parking', 'Concierge', 'Pool', 'Gym', 'Security'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Central Park Studio', description: 'Cozy studio near Central Park', images: [], address: '200 Park Ave, Midtown', location: 'Midtown', price: 350000, propertyType: 'STUDIO' as PropertyType, bedrooms: 0, bathrooms: 1, area: 500, amenities: ['Security', 'Elevator'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Sunset Boulevard House', description: 'Charming 3BHK house with large backyard', images: [], address: '75 Sunset Blvd, West End', location: 'West End', price: 780000, propertyType: 'HOUSE' as PropertyType, bedrooms: 3, bathrooms: 2, area: 2000, amenities: ['Garden', 'Garage', 'Fireplace'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Tech Park Commercial', description: 'Prime commercial space in tech hub', images: [], address: '500 Innovation Dr, Palo Alto', location: 'Palo Alto', price: 3500000, propertyType: 'COMMERCIAL' as PropertyType, bedrooms: 0, bathrooms: 2, area: 4000, amenities: ['Parking', 'Security', 'Elevator', 'Cafeteria'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Lakeview Apartment', description: 'Beautiful 1BHK apartment with lake views', images: [], address: '30 Lakeview Dr, Lakeview', location: 'Lakeview', price: 420000, propertyType: 'APARTMENT' as PropertyType, bedrooms: 1, bathrooms: 1, area: 800, amenities: ['Parking', 'Gym', 'Security'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Mountain Retreat Villa', description: 'Exclusive villa in the hills with panoramic views', images: [], address: '10 Hilltop Rd, Hilltop', location: 'Hilltop', price: 1800000, propertyType: 'VILLA' as PropertyType, bedrooms: 5, bathrooms: 4, area: 4500, amenities: ['Pool', 'Garden', 'Garage', 'Security', 'Home Theatre'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Beachfront Luxury Villa', description: 'Direct beach access luxury villa', images: [], address: '42 Ocean Dr, Santa Monica', location: 'Santa Monica', price: 3000000, propertyType: 'VILLA' as PropertyType, bedrooms: 4, bathrooms: 4, area: 3800, amenities: ['Beach Access', 'Pool', 'Garage', 'Security', 'Garden'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Modern Downtown Loft', description: 'Industrial style loft in downtown', images: [], address: '88 Arts District, Downtown', location: 'Downtown', price: 680000, propertyType: 'APARTMENT' as PropertyType, bedrooms: 2, bathrooms: 2, area: 1100, amenities: ['Parking', 'Gym', 'Rooftop'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Suburban Family Home', description: 'Perfect family home with great schools nearby', images: [], address: '25 Maple St, Suburbs', location: 'Suburbs', price: 650000, propertyType: 'HOUSE' as PropertyType, bedrooms: 3, bathrooms: 2, area: 1800, amenities: ['Garden', 'Garage', 'Fireplace'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Luxury Condo Midtown', description: 'High-end condo with premium finishes', images: [], address: '300 Park Ave, Midtown', location: 'Midtown', price: 950000, propertyType: 'APARTMENT' as PropertyType, bedrooms: 2, bathrooms: 2, area: 1400, amenities: ['Concierge', 'Pool', 'Gym', 'Parking', 'Security'], status: 'RESERVED' as PropertyStatus },
    { name: 'East Side Townhouse', description: 'Classic townhouse with modern renovation', images: [], address: '150 East St, East Side', location: 'East Side', price: 1200000, propertyType: 'HOUSE' as PropertyType, bedrooms: 3, bathrooms: 3, area: 2200, amenities: ['Garage', 'Garden', 'Fireplace'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Waterfront Condo', description: 'Modern condo with marina views', images: [], address: '200 Marina Blvd, Waterfront', location: 'Waterfront', price: 1500000, propertyType: 'APARTMENT' as PropertyType, bedrooms: 3, bathrooms: 2, area: 1600, amenities: ['Parking', 'Pool', 'Gym', 'Security', 'Marina Access'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Commercial Plaza Downtown', description: 'Prime retail space in high traffic area', images: [], address: '1 Market Square, Downtown', location: 'Downtown', price: 4500000, propertyType: 'COMMERCIAL' as PropertyType, bedrooms: 0, bathrooms: 3, area: 5000, amenities: ['Parking', 'Security', 'Loading Dock'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Green Park Studio', description: 'Affordable studio near Green Park', images: [], address: '55 Garden Ln, Green Park', location: 'Green Park', price: 280000, propertyType: 'STUDIO' as PropertyType, bedrooms: 0, bathrooms: 1, area: 450, amenities: ['Security'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Hilltop Estate', description: 'Magnificent estate with vineyard views', images: [], address: '1 Estate Rd, Hilltop', location: 'Hilltop', price: 5500000, propertyType: 'VILLA' as PropertyType, bedrooms: 6, bathrooms: 5, area: 6000, amenities: ['Pool', 'Garden', 'Vineyard', 'Guest House', 'Garage'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Denver Land Parcel', description: 'Prime development land in growing area', images: [], address: '500 Development Way, Denver', location: 'Denver', price: 800000, propertyType: 'LAND' as PropertyType, bedrooms: 0, bathrooms: 0, area: 10000, amenities: ['Utilities Available'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Beverly Hills Mansion', description: 'Stunning mansion with celebrity neighbors', images: [], address: '1 Beverly Dr, Beverly Hills', location: 'Beverly Hills', price: 8500000, propertyType: 'PENTHOUSE' as PropertyType, bedrooms: 5, bathrooms: 6, area: 5500, amenities: ['Pool', 'Spa', 'Home Theatre', 'Wine Cellar', 'Garage', 'Security', 'Garden'], status: 'AVAILABLE' as PropertyStatus },
    { name: 'Chicago Lake House', description: 'Beautiful lakefront property in Chicago', images: [], address: '77 Lakeshore Dr, Chicago', location: 'Chicago', price: 2200000, propertyType: 'HOUSE' as PropertyType, bedrooms: 4, bathrooms: 3, area: 3000, amenities: ['Lake Access', 'Garden', 'Garage', 'Fireplace'], status: 'RESERVED' as PropertyStatus },
  ]

  const properties = await Promise.all(
    propertyData.map(p => prisma.property.create({
      data: { ...p, organizationId: org.id },
    }))
  )
  console.log(`Created ${properties.length} properties`)

  const customerData = [
    { name: 'Sunita Williams', email: 'sunita.w@email.com', phone: '+1-555-1020', customerType: 'BUYER' as CustomerType, budget: 1400000, requirements: 'Looking for a spacious villa in San Francisco', preferredLocation: 'San Francisco', leadId: leads[19].id },
    { name: 'Robert Chen', email: 'robert.c@email.com', phone: '+1-555-2001', customerType: 'SELLER' as CustomerType, budget: null, requirements: 'Selling prime commercial real estate', preferredLocation: 'Downtown' },
    { name: 'Maria Garcia', email: 'maria.g@email.com', phone: '+1-555-2002', customerType: 'BUYER' as CustomerType, budget: 800000, requirements: 'Looking for 2BHK apartment', preferredLocation: 'Midtown' },
    { name: 'James Wilson', email: 'james.w@email.com', phone: '+1-555-2003', customerType: 'BOTH' as CustomerType, budget: 2000000, requirements: 'Buying a villa and selling current home', preferredLocation: 'Suburbs' },
    { name: 'Ananya Singh', email: 'ananya.s@email.com', phone: '+1-555-1004', customerType: 'BUYER' as CustomerType, budget: 2000000, requirements: 'Luxury penthouse in waterfront', preferredLocation: 'Waterfront', leadId: leads[3].id },
    { name: 'Jennifer Lee', email: 'jennifer.l@email.com', phone: '+1-555-2004', customerType: 'BUYER' as CustomerType, budget: 600000, requirements: 'First home, 2BHK or 3BHK', preferredLocation: 'East Side' },
    { name: 'David Brown', email: 'david.b@email.com', phone: '+1-555-2005', customerType: 'SELLER' as CustomerType, budget: null, requirements: 'Selling inherited property', preferredLocation: 'West End' },
    { name: 'Sarah Ahmed', email: 'sarah.a@email.com', phone: '+1-555-2006', customerType: 'BUYER' as CustomerType, budget: 3000000, requirements: 'Commercial space for restaurant chain', preferredLocation: 'Downtown' },
    { name: 'Tom Nakamura', email: 'tom.n@email.com', phone: '+1-555-2007', customerType: 'BUYER' as CustomerType, budget: 450000, requirements: 'Studio apartment for investment', preferredLocation: 'Green Park' },
    { name: 'Lisa Andersen', email: 'lisa.a@email.com', phone: '+1-555-2008', customerType: 'BOTH' as CustomerType, budget: 1500000, requirements: 'Upgrading to larger home', preferredLocation: 'Suburbs' },
  ]

  const customers = await Promise.all(
    customerData.map(c => prisma.customer.create({
      data: { ...c, organizationId: org.id },
    }))
  )
  console.log(`Created ${customers.length} customers`)

  const dealStages: DealStage[] = ['INQUIRY', 'QUALIFICATION', 'PROPERTY_VISIT', 'OFFER', 'NEGOTIATION', 'BOOKING', 'CLOSED_WON', 'CLOSED_LOST']
  const dealData = [
    { customerId: customers[0].id, propertyId: properties[8].id, ownerId: agents[1].id, stage: 'CLOSED_WON' as DealStage, value: 2800000, probability: 100, closingDate: new Date('2026-06-15') },
    { customerId: customers[1].id, propertyId: properties[5].id, ownerId: agents[2].id, stage: 'QUALIFICATION' as DealStage, value: 3500000, probability: 30 },
    { customerId: customers[2].id, propertyId: properties[0].id, ownerId: agents[3].id, stage: 'INQUIRY' as DealStage, value: 550000, probability: 15 },
    { customerId: customers[3].id, propertyId: properties[1].id, ownerId: agents[1].id, stage: 'NEGOTIATION' as DealStage, value: 1200000, probability: 70 },
    { customerId: customers[4].id, propertyId: properties[2].id, ownerId: agents[2].id, stage: 'BOOKING' as DealStage, value: 2500000, probability: 90, expectedCloseDate: new Date('2026-08-01') },
    { customerId: customers[5].id, propertyId: properties[12].id, ownerId: agents[3].id, stage: 'PROPERTY_VISIT' as DealStage, value: 1200000, probability: 45 },
    { customerId: customers[6].id, propertyId: properties[7].id, ownerId: agents[1].id, stage: 'OFFER' as DealStage, value: 1800000, probability: 60 },
    { customerId: customers[7].id, propertyId: properties[14].id, ownerId: agents[2].id, stage: 'INQUIRY' as DealStage, value: 4500000, probability: 20 },
    { customerId: customers[8].id, propertyId: properties[15].id, ownerId: agents[3].id, stage: 'CLOSED_LOST' as DealStage, value: 280000, probability: 0, closingDate: new Date('2026-05-20') },
    { customerId: customers[9].id, propertyId: properties[3].id, ownerId: agents[1].id, stage: 'QUALIFICATION' as DealStage, value: 780000, probability: 35 },
    { customerId: customers[0].id, propertyId: properties[13].id, ownerId: agents[2].id, stage: 'PROPERTY_VISIT' as DealStage, value: 1500000, probability: 50 },
    { customerId: customers[3].id, propertyId: properties[10].id, ownerId: agents[3].id, stage: 'NEGOTIATION' as DealStage, value: 650000, probability: 75, expectedCloseDate: new Date('2026-07-15') },
    { customerId: customers[5].id, propertyId: properties[6].id, ownerId: agents[1].id, stage: 'OFFER' as DealStage, value: 420000, probability: 65 },
    { customerId: customers[2].id, propertyId: properties[9].id, ownerId: agents[2].id, stage: 'BOOKING' as DealStage, value: 680000, probability: 95, expectedCloseDate: new Date('2026-07-01') },
    { customerId: customers[6].id, propertyId: properties[16].id, ownerId: agents[3].id, stage: 'INQUIRY' as DealStage, value: 5500000, probability: 10 },
  ]

  const deals = await Promise.all(
    dealData.map(d => prisma.deal.create({
      data: { ...d, organizationId: org.id },
    }))
  )
  console.log(`Created ${deals.length} deals`)

  const siteVisits = [
    { dateTime: new Date('2026-07-22T10:00:00'), status: 'SCHEDULED' as SiteVisitStatus, customerId: customers[2].id, propertyId: properties[0].id, agentId: agents[1].id, notes: 'First time viewing - interested in 2BHK' },
    { dateTime: new Date('2026-07-22T14:30:00'), status: 'SCHEDULED' as SiteVisitStatus, customerId: customers[4].id, propertyId: properties[2].id, agentId: agents[2].id, notes: 'Penthouse tour - very serious buyer' },
    { dateTime: new Date('2026-07-23T11:00:00'), status: 'SCHEDULED' as SiteVisitStatus, customerId: customers[3].id, propertyId: properties[1].id, agentId: agents[3].id, notes: 'Family viewing - interested in villa' },
    { dateTime: new Date('2026-07-24T09:00:00'), status: 'SCHEDULED' as SiteVisitStatus, customerId: customers[5].id, propertyId: properties[12].id, agentId: agents[1].id, notes: 'Second visit - likely to make offer' },
    { dateTime: new Date('2026-07-20T15:00:00'), status: 'COMPLETED' as SiteVisitStatus, customerId: customers[0].id, propertyId: properties[8].id, agentId: agents[1].id, notes: 'Final walkthrough before closing', feedback: 'Client very satisfied' },
    { dateTime: new Date('2026-07-18T10:30:00'), status: 'COMPLETED' as SiteVisitStatus, customerId: customers[7].id, propertyId: properties[14].id, agentId: agents[2].id, notes: 'Commercial space inspection', feedback: 'Excellent location, considering offer' },
    { dateTime: new Date('2026-07-25T16:00:00'), status: 'SCHEDULED' as SiteVisitStatus, customerId: customers[9].id, propertyId: properties[10].id, agentId: agents[3].id, notes: 'Family home viewing' },
    { dateTime: new Date('2026-07-19T13:00:00'), status: 'CANCELLED' as SiteVisitStatus, customerId: customers[6].id, propertyId: properties[7].id, agentId: agents[1].id, notes: 'Client cancelled - rescheduling' },
  ]

  await Promise.all(
    siteVisits.map(sv => prisma.siteVisit.create({
      data: { ...sv, organizationId: org.id },
    }))
  )
  console.log(`Created ${siteVisits.length} site visits`)

  const taskTitles = [
    { title: 'Call Rajesh Sharma - follow up', priority: 'HIGH' as TaskPriority, leadId: leads[0].id, assigneeId: agents[1].id },
    { title: 'Send property brochure to Priya Patel', priority: 'MEDIUM' as TaskPriority, leadId: leads[1].id, assigneeId: agents[2].id },
    { title: 'Prepare offer letter for Vikram Mehta', priority: 'HIGH' as TaskPriority, leadId: leads[4].id, assigneeId: agents[2].id },
    { title: 'Schedule site visit for Ananya Singh', priority: 'URGENT' as TaskPriority, leadId: leads[3].id, assigneeId: agents[3].id },
    { title: 'Collect KYC documents from Suresh Verma', priority: 'MEDIUM' as TaskPriority, leadId: leads[10].id, assigneeId: agents[1].id },
    { title: 'Follow up with Karan Malhotra', priority: 'HIGH' as TaskPriority, leadId: leads[12].id, assigneeId: agents[3].id },
    { title: 'Update property listing for Skyline Apartment', priority: 'LOW' as TaskPriority, assigneeId: agents[0].id },
    { title: 'Send Diwali greeting to all leads', priority: 'LOW' as TaskPriority, assigneeId: agents[0].id },
    { title: 'Review deal pipeline with team', priority: 'URGENT' as TaskPriority, assigneeId: agents[0].id },
    { title: 'Prepare monthly analytics report', priority: 'MEDIUM' as TaskPriority, assigneeId: agents[1].id },
    { title: 'Call Maria Garcia for feedback', priority: 'MEDIUM' as TaskPriority, customerId: customers[2].id, assigneeId: agents[3].id },
    { title: 'Draft sales contract for Beachfront Villa', priority: 'HIGH' as TaskPriority, customerId: customers[0].id, assigneeId: agents[1].id },
  ]

  await Promise.all(
    taskTitles.map(t => prisma.task.create({
      data: {
        ...t,
        organizationId: org.id,
        dueDate: new Date(Date.now() + Math.floor(Math.random() * 14) * 86400000),
        status: Math.random() > 0.3 ? 'PENDING' as TaskStatus : 'IN_PROGRESS' as TaskStatus,
      },
    }))
  )
  console.log(`Created ${taskTitles.length} tasks`)

  const activityTypes = ['CALL', 'EMAIL', 'NOTE', 'MEETING', 'VISIT', 'FOLLOW_UP']
  for (let i = 0; i < 30; i++) {
    const lead = leads[Math.floor(Math.random() * leads.length)]
    await prisma.activity.create({
      data: {
        type: activityTypes[Math.floor(Math.random() * activityTypes.length)],
        description: `Activity #${i + 1} for ${lead.name}`,
        userId: agents[Math.floor(Math.random() * agents.length)].id,
        leadId: lead.id,
        organizationId: org.id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 14) * 86400000),
      },
    })
  }
  console.log('Created 30 activities')

  for (let i = 0; i < 10; i++) {
    const lead = leads[Math.floor(Math.random() * leads.length)]
    await prisma.notification.create({
      data: {
        type: Math.random() > 0.5 ? 'LEAD_ASSIGNED' : 'FOLLOW_UP',
        title: `Action needed for ${lead.name}`,
        message: `${lead.name} requires attention - ${Math.random() > 0.5 ? 'follow up needed' : 'document pending'}`,
        userId: agents[Math.floor(Math.random() * agents.length)].id,
        leadId: lead.id,
        organizationId: org.id,
      },
    })
  }
  console.log('Created 10 notifications')

  for (let i = 0; i < 150; i++) {
    const lead = leads[Math.floor(Math.random() * leads.length)]
    await prisma.aIRecommendation.create({
      data: {
        type: Math.random() > 0.5 ? 'LEAD_SCORE' : 'FOLLOW_UP',
        title: `AI Recommendation for ${lead.name}`,
        description: Math.random() > 0.5
          ? `Lead ${lead.name} shows high buying intent. Score: ${Math.floor(Math.random() * 50) + 50}/100`
          : `Follow up recommended for ${lead.name} - no activity in ${Math.floor(Math.random() * 10) + 5} days`,
        score: Math.floor(Math.random() * 100),
        leadId: lead.id,
        organizationId: org.id,
      },
    })
  }
  console.log('Created 150 AI recommendations')

  console.log('\n✅ Seeding complete!')
  console.log('📧 Admin login: admin@demo.com / password123')
  console.log('📧 Agent login: agent1@demo.com / password123')
  console.log(`🏢 Organization: ${org.name}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
