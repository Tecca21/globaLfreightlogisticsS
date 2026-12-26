const TRACKING_STAGES = [
  {
    code: 'ORDER_CONFIRMED',
    step: 1,
    label: 'ORDER CONFIRMED',
    description: 'Shipment booking has been successfully registered in the system.'
  },
  {
    code: 'SHIPMENT_RECEIVED',
    step: 2,
    label: 'SHIPMENT RECEIVED',
    description: 'Package received at the origin facility.'
  },
  {
    code: 'PROCESSING_AT_ORIGIN',
    step: 3,
    label: 'PROCESSING AT ORIGIN FACILITY',
    description: 'Package is being inspected, sorted and prepared for transportation.'
  },
  {
    code: 'DEPARTED_ORIGIN',
    step: 4,
    label: 'DEPARTED ORIGIN FACILITY',
    description: 'Shipment has left the initial distribution facility.'
  },
  {
    code: 'IN_TRANSIT',
    step: 5,
    label: 'IN TRANSIT',
    description: 'Shipment is travelling to its destination through the selected transportation network.'
  },
  {
    code: 'ARRIVED_INTERNATIONAL_HUB',
    step: 6,
    label: 'ARRIVED AT INTERNATIONAL HUB',
    description: 'Shipment has reached an international logistics hub.'
  },
  {
    code: 'CUSTOMS_CLEARANCE',
    step: 7,
    label: 'CUSTOMS CLEARANCE',
    description: 'Shipment is undergoing the required customs procedures.'
  },
  {
    code: 'CUSTOMS_CLEARED',
    step: 8,
    label: 'CUSTOMS CLEARED',
    description: 'Customs processing has been completed.'
  },
  {
    code: 'ARRIVED_DESTINATION_COUNTRY',
    step: 9,
    label: 'ARRIVED AT DESTINATION COUNTRY',
    description: 'Shipment has arrived in the destination country.'
  },
  {
    code: 'ARRIVED_LOCAL_FACILITY',
    step: 10,
    label: 'ARRIVED AT LOCAL DISTRIBUTION FACILITY',
    description: 'Shipment is being prepared for final delivery.'
  },
  {
    code: 'OUT_FOR_DELIVERY',
    step: 11,
    label: 'OUT FOR DELIVERY',
    description: 'Shipment has been assigned to a delivery courier.'
  },
  {
    code: 'DELIVERED',
    step: 12,
    label: 'DELIVERED',
    description: 'Shipment has successfully reached its recipient.'
  }
];

const STAGE_BY_CODE = TRACKING_STAGES.reduce((acc, s) => {
  acc[s.code] = s;
  return acc;
}, {});

const SHIPPING_METHODS = [
  'Air Freight',
  'Sea Freight',
  'Road Transportation',
  'Express Delivery',
  'International Shipping',
  'Warehousing & Distribution'
];

const ROLES = ['super_admin', 'operations', 'support'];

const INVALID_TRACKING_MESSAGE =
  'We couldn’t find a shipment associated with this tracking number. Please verify your tracking number and try again.';

module.exports = {
  TRACKING_STAGES,
  STAGE_BY_CODE,
  SHIPPING_METHODS,
  ROLES,
  INVALID_TRACKING_MESSAGE
};
