const store = {
  users: [
    {
      _id: 'usr-admin-1',
      name: 'Motobond Admin',
      email: 'admin@motobond.local',
      role: 'admin'
    },
    {
      _id: 'usr-emp-1',
      name: 'Warehouse Staff',
      email: 'staff@motobond.local',
      role: 'employee'
    }
  ],
  products: [
    {
      _id: 'prod-1',
      sku: 'VHB-12',
      name: 'VHB-type acrylic foam, 12 mm × 100 m',
      category: 'Foam Mounting',
      application: 'Automotive trim, emblems, and structural body panels',
      thicknessMm: 1.1,
      widthMm: 12,
      rollLengthM: 100,
      stockRolls: 40,
      status: 'in_stock'
    },
    {
      _id: 'prod-2',
      sku: 'HTM-24',
      name: 'High-heat masking tape, 24 mm × 50 m',
      category: 'High-Heat Masking',
      application: 'Powder coating and paint bake ovens',
      thicknessMm: 0.14,
      widthMm: 24,
      rollLengthM: 50,
      stockRolls: 65,
      status: 'in_stock'
    },
    {
      _id: 'prod-3',
      sku: 'EVI-19',
      name: 'EV harness & battery insulation tape, 19 mm × 33 m',
      category: 'EV & Electrical',
      application: 'High-voltage wire harnesses and battery modules',
      thicknessMm: 0.18,
      widthMm: 19,
      rollLengthM: 33,
      stockRolls: 12,
      status: 'low_stock'
    }
  ],
  rolls: [
    {
      _id: 'roll-1',
      rollId: 'MB-R-000001',
      sku: 'VHB-12',
      name: 'VHB-type acrylic foam, 12 mm × 100 m',
      originalMeters: 100,
      usedMeters: 0,
      leftMeters: 100,
      location: 'Rack A1',
      status: 'in_stock'
    },
    {
      _id: 'roll-2',
      rollId: 'MB-R-000002',
      sku: 'HTM-24',
      name: 'High-heat masking tape, 24 mm × 50 m',
      originalMeters: 50,
      usedMeters: 10,
      leftMeters: 40,
      location: 'Rack B2',
      status: 'in_stock'
    }
  ],
  transactions: [],
  enquiries: []
};

module.exports = store;