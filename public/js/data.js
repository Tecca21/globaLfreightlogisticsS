export const COMPANY = {
  name: 'GLOBAL FREIGHT LOGISTICS',
  shortName: 'GFL',
  tagline: 'Delivering Beyond Boundaries.',
  email: 'support@globalfreightlogistics.com',
  salesEmail: 'sales@globalfreightlogistics.com',
  phone: '+1 (800) 555-0194',
  whatsappNumber: '18005550194',
  whatsappLabel: 'Chat on WhatsApp',
  address: '420 Harbour Gateway Blvd, Suite 900, Newark, NJ 07105, United States',
  hours: '24/7 Operations Desk · Mon–Sun Global Coverage'
};

export const IMAGES = {
  hero: {
    local: '/assets/images/hero-freight.jpg',
    fallback: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1800&q=80'
  },
  air: {
    local: '/assets/images/air-freight.jpg',
    fallback: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80'
  },
  sea: {
    local: '/assets/images/sea-freight.jpg',
    fallback: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80'
  },
  road: {
    local: '/assets/images/road-freight.jpg',
    fallback: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1200&q=80'
  },
  warehousing: {
    local: '/assets/images/warehousing.jpg',
    fallback: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80'
  },
  hub: {
    local: '/assets/images/global-hub.jpg',
    fallback: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80'
  }
};

export const TRACKING_STAGES = [
  { code: 'ORDER_CONFIRMED', step: 1, label: 'ORDER CONFIRMED', icon: 'checkCircle', description: 'Shipment booking has been successfully registered in the system.' },
  { code: 'SHIPMENT_RECEIVED', step: 2, label: 'SHIPMENT RECEIVED', icon: 'package', description: 'Package received at the origin facility.' },
  { code: 'PROCESSING_AT_ORIGIN', step: 3, label: 'PROCESSING AT ORIGIN FACILITY', icon: 'clipboard', description: 'Package is being inspected, sorted and prepared for transportation.' },
  { code: 'DEPARTED_ORIGIN', step: 4, label: 'DEPARTED ORIGIN FACILITY', icon: 'arrowRightCircle', description: 'Shipment has left the initial distribution facility.' },
  { code: 'IN_TRANSIT', step: 5, label: 'IN TRANSIT', icon: 'plane', description: 'Shipment is travelling to its destination through the selected transportation network.' },
  { code: 'ARRIVED_INTERNATIONAL_HUB', step: 6, label: 'ARRIVED AT INTERNATIONAL HUB', icon: 'globe', description: 'Shipment has reached an international logistics hub.' },
  { code: 'CUSTOMS_CLEARANCE', step: 7, label: 'CUSTOMS CLEARANCE', icon: 'shield', description: 'Shipment is undergoing the required customs procedures.' },
  { code: 'CUSTOMS_CLEARED', step: 8, label: 'CUSTOMS CLEARED', icon: 'fileCheck', description: 'Customs processing has been completed.' },
  { code: 'ARRIVED_DESTINATION_COUNTRY', step: 9, label: 'ARRIVED AT DESTINATION COUNTRY', icon: 'flag', description: 'Shipment has arrived in the destination country.' },
  { code: 'ARRIVED_LOCAL_FACILITY', step: 10, label: 'ARRIVED AT LOCAL DISTRIBUTION FACILITY', icon: 'warehouse', description: 'Shipment is being prepared for final delivery.' },
  { code: 'OUT_FOR_DELIVERY', step: 11, label: 'OUT FOR DELIVERY', icon: 'truck', description: 'Shipment has been assigned to a delivery courier.' },
  { code: 'DELIVERED', step: 12, label: 'DELIVERED', icon: 'homeCheck', description: 'Shipment has successfully reached its recipient.' }
];

export const SHIPPING_METHODS = [
  'Air Freight',
  'Sea Freight',
  'Road Transportation',
  'Express Delivery',
  'International Shipping',
  'Warehousing & Distribution'
];

export const SERVICES = [
  {
    slug: 'international-shipping',
    title: 'International Shipping',
    shortTag: 'Cross-Border',
    icon: 'globe',
    image: IMAGES.hub,
    transitWindow: '2–12 Business Days (by mode)',
    summary: 'End-to-end door-to-door global forwarding with customs documentation support and verified milestone tracking.',
    description: 'Global Freight Logistics orchestrates complex cross-border freight movements from pickup at the sender’s dock through export screening, international linehaul, customs clearance, and final-mile delivery.',
    capabilities: [
      'Door-to-door and port-to-port Incoterms® (EXW, FOB, CIF, DAP, DDP)',
      'Automated HS-code classification support and commercial invoice validation',
      'Export and import customs documentation support',
      'Multi-modal air, ocean, and inland trucking consolidation',
      'Cargo insurance options covering high-value and temperature-sensitive freight',
      'Verified 12-stage tracking with recipient privacy protection'
    ],
    idealFor: ['Global e-commerce & retail brands', 'Manufacturing supply chains', 'Industrial machinery & spare parts', 'Corporate relocations & project cargo']
  },
  {
    slug: 'air-freight',
    title: 'Air Freight',
    shortTag: 'Air Cargo',
    icon: 'plane',
    image: IMAGES.air,
    transitWindow: '1–5 Business Days',
    summary: 'Priority and consolidated air cargo services connecting major international airport hubs with strict security screening and predictable uplift schedules.',
    description: 'When speed, schedule integrity, and careful handling matter most, our Air Freight division reserves direct and deferred cargo capacity with leading international freighter and belly-hold carriers.',
    capabilities: [
      'Next-flight-out (NFO) and priority charter solutions for urgent cargo',
      'Airport-to-airport, door-to-airport, and door-to-door air forwarding',
      'Consolidated weekly airfreight programs reducing per-kilogram cost',
      'Dangerous goods (IATA DGR) and lithium-battery compliant handling',
      'Cool-chain air containers for pharmaceuticals and perishables',
      'Real-time booking confirmation and milestone updates at every hub'
    ],
    idealFor: ['High-value electronics & semiconductors', 'Medical equipment & pharmaceuticals', 'Time-critical manufacturing components', 'Seasonal retail launches']
  },
  {
    slug: 'sea-freight',
    title: 'Sea Freight',
    shortTag: 'Ocean Cargo',
    icon: 'ship',
    image: IMAGES.sea,
    transitWindow: '14–42 Days (route dependent)',
    summary: 'Cost-efficient FCL and LCL ocean freight across major global maritime trade lanes, backed by port drayage and transparent container milestone updates.',
    description: 'Our Sea Freight network provides scalable ocean capacity for full container loads, less-than-container consolidations, and oversized breakbulk cargo moving between deep-water ports worldwide.',
    capabilities: [
      'Full Container Load (FCL): 20ft, 40ft, 40ft High-Cube, and Open-Top units',
      'Less-than-Container Load (LCL) weekly consolidations with direct de-vanning',
      'Temperature-controlled Reefer containers with monitored transit logs',
      'Bill of Lading preparation, ISF filing, and port customs coordination',
      'Roll-on/Roll-off (RoRo) and out-of-gauge project cargo planning',
      'Integrated origin pickup and destination port drayage'
    ],
    idealFor: ['High-volume wholesale imports', 'Furniture, textiles & consumer goods', 'Heavy industrial equipment', 'Automotive & agricultural exports']
  },
  {
    slug: 'road-transportation',
    title: 'Road Transportation',
    shortTag: 'Overland Fleet',
    icon: 'truck',
    image: IMAGES.road,
    transitWindow: '1–6 Business Days (regional)',
    summary: 'Reliable Full Truckload (FTL), Less-than-Truckload (LTL), and cross-border overland freight linking factories, inland depots, ports, and retail centers.',
    description: 'Our modern overland network bridges ports, airports, warehouses, and final customer docks with scheduled linehaul departures, liftgate delivery options, and strict chain-of-custody verification.',
    capabilities: [
      'Dedicated Full Truckload (FTL) and economical LTL pallet distribution',
      'Cross-border trucking across North America, Europe, and regional corridors',
      'Flatbed, curtainside, box trailer, and climate-controlled reefers',
      'First-mile port drayage and final-mile white-glove delivery',
      'Electronic proof of delivery (ePOD) captured upon handover',
      'Flexible appointment scheduling for high-volume receiving docks'
    ],
    idealFor: ['Intermodal port-to-warehouse moves', 'Regional B2B pallet replenishment', 'E-commerce linehaul transfers', 'Oversized domestic equipment']
  },
  {
    slug: 'express-delivery',
    title: 'Express Delivery',
    shortTag: 'Time-Critical',
    icon: 'zap',
    image: IMAGES.hero,
    transitWindow: 'Same-Day to 72 Hours',
    summary: 'Door-to-door expedited courier and urgent parcel delivery with priority customs pre-clearance and dedicated handover verification.',
    description: 'Built for urgent commercial documents, replacement components, and critical parcels, Express Delivery accelerates every checkpoint — from immediate pickup dispatch through priority customs clearance and courier drop-off.',
    capabilities: [
      'Priority courier collection within hours of booking confirmation',
      'Pre-arrival electronic customs clearance to eliminate border delays',
      'Signature-required and identity-verified delivery options',
      'Saturday and after-hours delivery availability in major metros',
      'Dedicated shipment specialist monitoring until confirmed delivery',
      'End-to-end packaging protection and tamper-evident sealing'
    ],
    idealFor: ['Legal & trade documentation', 'Emergency engineering spare parts', 'Luxury retail & boutique orders', 'Urgent medical samples']
  },
  {
    slug: 'warehousing',
    title: 'Warehousing & Distribution',
    shortTag: 'Fulfillment',
    icon: 'warehouse',
    image: IMAGES.warehousing,
    transitWindow: 'Same-Day Pick & Pack',
    summary: 'Warehousing and fulfillment services offering pallet storage, inventory visibility, pick-and-pack, and cross-docking.',
    description: 'Store inventory closer to your end customers in our secure, climate-ready distribution centers. We unify inbound freight receiving, SKU-level inventory management, order fulfillment, and outbound carrier dispatch.',
    capabilities: [
      'Short-term and long-term racked pallet and bulk storage',
      'Rapid cross-docking and container transloading near major ports',
      'B2B pallet building, retail compliance labeling, and kitting',
      'Direct e-commerce pick-and-pack fulfillment',
      'Secure storage with controlled access',
      'Cycle counting and structured inventory reconciliation reporting'
    ],
    idealFor: ['Omnichannel retailers & DTC brands', 'Regional distribution hubs', 'Seasonal inventory overflow', 'Import consolidation & staging']
  }
];

export const DESTINATIONS = [
  { region: 'North America', code: 'NA', hubs: 'Newark (EWR), Chicago (ORD), Los Angeles (LAX), Miami (MIA), Toronto (YYZ), Houston (IAH)' },
  { region: 'Europe', code: 'EU', hubs: 'Rotterdam (RTM), Frankfurt (FRA), London (LHR), Antwerp (ANR), Paris (CDG), Milan (MXP)' },
  { region: 'Asia-Pacific', code: 'APAC', hubs: 'Singapore (SIN), Shanghai (PVG), Hong Kong (HKG), Tokyo (NRT), Sydney (SYD), Busan (PUS)' },
  { region: 'Middle East', code: 'ME', hubs: 'Dubai (DXB), Jebel Ali, Doha (DOH), Riyadh (RUH), Jeddah (JED)' },
  { region: 'Africa', code: 'AF', hubs: 'Lagos (LOS), Accra (ACC), Nairobi (NBO), Johannesburg (JNB), Cape Town (CPT), Cairo (CAI)' },
  { region: 'Latin America', code: 'LATAM', hubs: 'São Paulo (GRU), Panama City (PTY), Mexico City (MEX), Bogotá (BOG), Santiago (SCL)' }
];

export const FAQS = [
  {
    q: 'How do I track my shipment with Global Freight Logistics?',
    a: 'Enter your unique tracking number (for example, format GFL-YYMMDD-XXXXXX) on the homepage or the Track Shipment page. All tracking data is retrieved directly from our operations database, displaying verified facility milestones, your 12-stage journey timeline, and an interactive route map.'
  },
  {
    q: 'Why does it say my tracking number could not be found?',
    a: 'We only display genuine shipment records stored in our active database. Double-check for extra spaces or mistyped characters. Newly booked shipments appear immediately once registered by our operations desk. If you still cannot locate your shipment, contact our support team with your booking confirmation.'
  },
  {
    q: 'Does the interactive map display live GPS coordinates?',
    a: 'No. For accuracy and operational integrity, Global Freight Logistics only displays verified booking locations (origin and destination) and recorded transit hub milestones entered by authorized staff. We never fabricate or simulate live GPS positions as verified real-time locations.'
  },
  {
    q: 'How is recipient privacy protected on public tracking pages?',
    a: 'To protect personal data, public tracking results automatically mask recipient full names, street addresses, email addresses, and phone numbers while keeping city, country, package details, and verified journey milestones clear for authorized recipients.'
  },
  {
    q: 'What are the 12 stages of a Global Freight Logistics shipment?',
    a: 'Every shipment progresses through structured milestones: Order Confirmed, Shipment Received, Processing at Origin Facility, Departed Origin Facility, In Transit, Arrived at International Hub, Customs Clearance, Customs Cleared, Arrived at Destination Country, Arrived at Local Distribution Facility, Out for Delivery, and Delivered.'
  },
  {
    q: 'How do customs clearance delays affect estimated delivery dates?',
    a: 'Customs clearance duration varies by destination country, commodity classification, and documentation completeness. Accurate commercial invoices and harmonized tariff codes minimize holds. If a customs inspection adjusts your timeline, our team updates your Estimated Delivery Date directly in the system.'
  },
  {
    q: 'Can I upload or request commercial invoices, bills of lading, or packing lists?',
    a: 'Yes. Authorized logistics administrators securely store shipping documents — including commercial invoices, airway bills, bills of lading, and customs certificates — directly against each shipment record inside our protected operations portal. Contact support to request copies for your shipment.'
  },
  {
    q: 'Do you support both commercial B2B freight and personal international shipments?',
    a: 'Yes. We move palletized commercial cargo, full ocean containers, urgent air freight, and individual international shipments with flexible Incoterms® and door-to-door handling.'
  }
];

// Preset international hub coordinates for Admin convenience (only saved when Admin selects them!)
export const HUB_PRESETS = [
  { label: 'Newark / New York, United States', city: 'Newark', country: 'United States', lat: 40.6895, lng: -74.1745 },
  { label: 'Los Angeles, United States', city: 'Los Angeles', country: 'United States', lat: 33.9416, lng: -118.4085 },
  { label: 'Chicago, United States', city: 'Chicago', country: 'United States', lat: 41.9742, lng: -87.9073 },
  { label: 'Miami, United States', city: 'Miami', country: 'United States', lat: 25.7959, lng: -80.2870 },
  { label: 'Houston, United States', city: 'Houston', country: 'United States', lat: 29.9902, lng: -95.3368 },
  { label: 'Toronto, Canada', city: 'Toronto', country: 'Canada', lat: 43.6777, lng: -79.6248 },
  { label: 'London, United Kingdom', city: 'London', country: 'United Kingdom', lat: 51.4700, lng: -0.4543 },
  { label: 'Rotterdam, Netherlands', city: 'Rotterdam', country: 'Netherlands', lat: 51.9244, lng: 4.4777 },
  { label: 'Frankfurt, Germany', city: 'Frankfurt', country: 'Germany', lat: 50.0379, lng: 8.5622 },
  { label: 'Paris, France', city: 'Paris', country: 'France', lat: 49.0097, lng: 2.5479 },
  { label: 'Dubai, United Arab Emirates', city: 'Dubai', country: 'United Arab Emirates', lat: 25.2532, lng: 55.3657 },
  { label: 'Singapore, Singapore', city: 'Singapore', country: 'Singapore', lat: 1.3644, lng: 103.9915 },
  { label: 'Shanghai, China', city: 'Shanghai', country: 'China', lat: 31.1443, lng: 121.8083 },
  { label: 'Hong Kong, China', city: 'Hong Kong', country: 'China', lat: 22.3080, lng: 113.9185 },
  { label: 'Tokyo, Japan', city: 'Tokyo', country: 'Japan', lat: 35.7720, lng: 140.3929 },
  { label: 'Lagos, Nigeria', city: 'Lagos', country: 'Nigeria', lat: 6.5774, lng: 3.3212 },
  { label: 'Accra, Ghana', city: 'Accra', country: 'Ghana', lat: 5.6052, lng: -0.1668 },
  { label: 'Nairobi, Kenya', city: 'Nairobi', country: 'Kenya', lat: -1.3192, lng: 36.9278 },
  { label: 'Johannesburg, South Africa', city: 'Johannesburg', country: 'South Africa', lat: -26.1367, lng: 28.2411 },
  { label: 'Sydney, Australia', city: 'Sydney', country: 'Australia', lat: -33.9399, lng: 151.1753 },
  { label: 'São Paulo, Brazil', city: 'São Paulo', country: 'Brazil', lat: -23.4356, lng: -46.4731 }
];
