import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const Role = {
  CUSTOMER: 'CUSTOMER',
  PROVIDER: 'PROVIDER',
  ADMIN: 'ADMIN',
};

const BookingStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  ON_THE_WAY: 'ON_THE_WAY',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

async function main() {
  console.log('🌱 Starting Namma Ooru Helper database seeding...');

  // Clean existing data
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.service.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.user.deleteMany();

  // Password hashing
  const defaultPassword = await bcrypt.hash('password123', 10);
  const adminPassword = await bcrypt.hash('admin123', 10);

  // 1. Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Namma Ooru Admin',
      email: 'admin@nammaooru.com',
      password: adminPassword,
      role: Role.ADMIN,
      phone: '+91 98765 00000',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  // 2. Create Demo Customers
  const customer1 = await prisma.user.create({
    data: {
      name: 'Anand Kumar',
      email: 'customer@nammaooru.com',
      password: defaultPassword,
      role: Role.CUSTOMER,
      phone: '+91 98765 11111',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: 'Priya Ramesh',
      email: 'priya@example.com',
      password: defaultPassword,
      role: Role.CUSTOMER,
      phone: '+91 98765 22222',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    },
  });

  const customer3 = await prisma.user.create({
    data: {
      name: 'Karthik Raja',
      email: 'karthik@example.com',
      password: defaultPassword,
      role: Role.CUSTOMER,
      phone: '+91 98765 33333',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    },
  });

  // 3. Create Categories
  const categoriesData = [
    {
      name: 'Plumbing',
      slug: 'plumbing',
      description: 'Pipe leaks, tap repairs, bathroom fittings & drainage clearing',
      iconName: 'Wrench',
      image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&auto=format&fit=crop&q=80',
      popularOrder: 1,
    },
    {
      name: 'Electrical',
      slug: 'electrical',
      description: 'Wiring fixes, switchboard installation, fan & light repairs',
      iconName: 'Zap',
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop&q=80',
      popularOrder: 2,
    },
    {
      name: 'AC Repair & Service',
      slug: 'ac-repair',
      description: 'AC wet cleaning, gas filling, cooling issue fixes & installation',
      iconName: 'Wind',
      image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=500&auto=format&fit=crop&q=80',
      popularOrder: 3,
    },
    {
      name: 'Bike & Car Repair',
      slug: 'vehicle-repair',
      description: 'On-spot breakdown help, engine servicing & battery jumpstart',
      iconName: 'Car',
      image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=500&auto=format&fit=crop&q=80',
      popularOrder: 4,
    },
    {
      name: 'Laptop & Computer Repair',
      slug: 'laptop-repair',
      description: 'Screen replacement, OS installation, SSD upgrade & chip level repair',
      iconName: 'Laptop',
      image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=80',
      popularOrder: 5,
    },
    {
      name: 'Mobile Phone Repair',
      slug: 'mobile-repair',
      description: 'Display replacement, battery change, charging port fix',
      iconName: 'Smartphone',
      image: 'https://images.unsplash.com/photo-1596558450255-7c0b7be9d56a?w=500&auto=format&fit=crop&q=80',
      popularOrder: 6,
    },
    {
      name: 'Carpentry',
      slug: 'carpentry',
      description: 'Custom furniture, door lock installation & cabinet repairs',
      iconName: 'Hammer',
      image: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?w=500&auto=format&fit=crop&q=80',
      popularOrder: 7,
    },
    {
      name: 'Deep Home Cleaning',
      slug: 'deep-cleaning',
      description: 'Full house deep cleaning, sofa shampooing & bathroom sanitization',
      iconName: 'Sparkles',
      image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&auto=format&fit=crop&q=80',
      popularOrder: 8,
    },
  ];

  const categoriesMap: Record<string, any> = {};
  for (const cat of categoriesData) {
    const createdCat = await prisma.serviceCategory.create({ data: cat });
    categoriesMap[cat.slug] = createdCat;
  }

  // 4. Create 20 Service Providers
  const providersRawData = [
    {
      name: 'Selvam Plumbing Services',
      email: 'provider@nammaooru.com',
      phone: '+91 98401 12345',
      area: 'T. Nagar',
      address: '42 Usman Road, T. Nagar, Chennai',
      lat: 13.0418,
      lng: 80.2341,
      categorySlug: 'plumbing',
      bio: 'Master plumber with 14+ years experience fixing residential leaks, overhead tanks, and underground pipelines. Fast emergency response.',
      exp: 14,
      minPrice: 250,
      maxPrice: 1200,
      rating: 4.9,
      reviewCount: 48,
      isVerified: true,
      services: [
        { title: 'Tap & Leak Fix', price: 250, desc: 'Quick fix for leaking taps, flush valves, and joint leaks.' },
        { title: 'Drainage Pipe Unclogging', price: 600, desc: 'Complete block clearance using modern pressure cable tools.' },
        { title: 'Water Tank Cleaning', price: 1200, desc: 'Chemical-free deep sanitization of overhead Sintex tanks.' }
      ]
    },
    {
      name: 'Vetri Power Electricals',
      email: 'vetri.elec@example.com',
      phone: '+91 98402 23456',
      area: 'Velachery',
      address: '15 100 Feet Bypass Road, Velachery, Chennai',
      lat: 12.9781,
      lng: 80.2184,
      categorySlug: 'electrical',
      bio: 'Certified A-grade electrical technician specializing in short circuit troubleshooting, inverter wiring, and smart home lighting.',
      exp: 9,
      minPrice: 300,
      maxPrice: 2500,
      rating: 4.8,
      reviewCount: 36,
      isVerified: true,
      services: [
        { title: 'Switchboard Installation', price: 350, desc: 'Installation of modern modular switchboards and sockets.' },
        { title: 'Inverter & Battery Wiring', price: 800, desc: 'Complete backup power connection for home appliances.' },
        { title: 'Full House Inspection & Rewiring', price: 2500, desc: 'Safety audit and rewiring for old apartments.' }
      ]
    },
    {
      name: 'Cool Breeze AC Techs',
      email: 'coolbreeze@example.com',
      phone: '+91 98403 34567',
      area: 'Adyar',
      address: '88 LB Road, Adyar, Chennai',
      lat: 13.0012,
      lng: 80.2565,
      categorySlug: 'ac-repair',
      bio: 'Prompt AC servicing, Jet Pump wet cleaning, R32/R410 gas refill, and PCB board repairs for Split & Window units.',
      exp: 11,
      minPrice: 499,
      maxPrice: 3500,
      rating: 4.9,
      reviewCount: 62,
      isVerified: true,
      services: [
        { title: 'Jet Pump Foam Wash (Split AC)', price: 599, desc: 'Deep indoor & outdoor unit wet cleaning with antibacterial spray.' },
        { title: 'AC Gas Top Up / Refill', price: 1800, desc: 'Environment-friendly refrigerant leak check and full charge.' },
        { title: 'AC Dismantling & Uninstallation', price: 899, desc: 'Safe pump down and uninstallation without gas loss.' }
      ]
    },
    {
      name: 'Mylapore Motors & Mobile Mechanics',
      email: 'mylaporemotors@example.com',
      phone: '+91 98404 45678',
      area: 'Mylapore',
      address: '24 Luz Church Road, Mylapore, Chennai',
      lat: 13.0339,
      lng: 80.2676,
      categorySlug: 'vehicle-repair',
      bio: 'Doorstep bike & car breakdown assistance. Battery jumpstarts, puncture repair, engine oil change, and clutch cable replacements.',
      exp: 12,
      minPrice: 350,
      maxPrice: 4500,
      rating: 4.7,
      reviewCount: 29,
      isVerified: true,
      services: [
        { title: 'Doorstep Bike General Service', price: 799, desc: 'Engine oil replacement, brake adjusting, chain lube, and spark plug clean.' },
        { title: 'Car Battery Jumpstart & Diagnostic', price: 499, desc: 'Quick 30-min doorstep arrival for dead batteries.' },
        { title: 'On-road Puncture Assistance', price: 350, desc: 'Tubeless puncture repair at your home or road location.' }
      ]
    },
    {
      name: 'SpeedTech Laptop Hub',
      email: 'speedtech@example.com',
      phone: '+91 98405 56789',
      area: 'Anna Nagar',
      address: '102 2nd Avenue, Anna Nagar, Chennai',
      lat: 13.0850,
      lng: 80.2101,
      categorySlug: 'laptop-repair',
      bio: 'Chip-level laptop motherboard technicians. MacBooks, Dell, HP, Lenovo screen replacement, SSD speedup upgrades in 2 hours.',
      exp: 8,
      minPrice: 400,
      maxPrice: 5000,
      rating: 4.85,
      reviewCount: 54,
      isVerified: true,
      services: [
        { title: 'SSD Speedup Upgrade (256GB/512GB)', price: 2800, desc: 'High-speed NVMe SSD + OS clone for 5x faster boot.' },
        { title: 'Laptop Screen Replacement', price: 3500, desc: 'Original IPS FHD display panels with 6 month warranty.' },
        { title: 'Laptop Thermal Paste & Dust Clean', price: 599, desc: 'Internal fan cleaning and Arctic MX-4 thermal paste replacement.' }
      ]
    },
    {
      name: 'iFixit Mobile Doctors',
      email: 'ifixitmobile@example.com',
      phone: '+91 98406 67890',
      area: 'Nungambakkam',
      address: '55 Sterling Road, Nungambakkam, Chennai',
      lat: 13.0626,
      lng: 80.2407,
      categorySlug: 'mobile-repair',
      bio: 'Doorstep mobile screen & battery replacement for iPhone, Samsung, OnePlus, Xiaomi. Original OEM parts with warranty.',
      exp: 7,
      minPrice: 350,
      maxPrice: 4000,
      rating: 4.9,
      reviewCount: 41,
      isVerified: true,
      services: [
        { title: 'Doorstep Screen Glass Replacement', price: 1999, desc: 'Broken touch glass fix using OCA laminating machine.' },
        { title: 'Battery Replacement with Warranty', price: 1200, desc: '100% capacity original grade battery swap.' },
        { title: 'Charging Port Repair', price: 450, desc: 'Type-C / Lightning port cleaning or replacement.' }
      ]
    },
    {
      name: 'Kannan Wood Crafts & Carpentry',
      email: 'kannanwood@example.com',
      phone: '+91 98407 78901',
      area: 'Porur',
      address: '12 Mount Poonamallee Road, Porur, Chennai',
      lat: 13.0382,
      lng: 80.1565,
      categorySlug: 'carpentry',
      bio: 'Expert carpenter specializing in modular kitchen door alignments, main door safety locks, custom bookshelves, and bed assembly.',
      exp: 16,
      minPrice: 400,
      maxPrice: 6000,
      rating: 4.75,
      reviewCount: 31,
      isVerified: true,
      services: [
        { title: 'Godrej Ultra Lock Installation', price: 550, desc: 'Precision mortise lock fitting for main doors.' },
        { title: 'Cabinet Hinge & Drawer Repair', price: 400, desc: 'Soft-close hydraulic hinge replacements.' },
        { title: 'Custom TV Unit Assembly', price: 1800, desc: 'Wall mounting and custom wooden shelving.' }
      ]
    },
    {
      name: 'SparkleClean Home Services',
      email: 'sparkleclean@example.com',
      phone: '+91 98408 89012',
      area: 'OMR Perungudi',
      address: '77 Rajiv Gandhi Salai, Perungudi, Chennai',
      lat: 12.9644,
      lng: 80.2447,
      categorySlug: 'deep-cleaning',
      bio: 'Professional deep cleaning crew equipped with industrial single-disc floor scrubbers, vacuum machines, and eco-friendly chemicals.',
      exp: 6,
      minPrice: 999,
      maxPrice: 7500,
      rating: 4.95,
      reviewCount: 77,
      isVerified: true,
      services: [
        { title: 'Full 2BHK Deep Home Cleaning', price: 3999, desc: 'Balcony, kitchen oil degreasing, windows, floors & doors.' },
        { title: 'Bathroom Deep Sanitization (per bath)', price: 799, desc: 'Hard water tile stain removal and steam disinfections.' },
        { title: 'Sofa 5-Seater Shampooing', price: 1299, desc: 'Fabric extraction wash to remove dust mites and odors.' }
      ]
    },
    {
      name: 'Balaji Electrical Works',
      email: 'balaji.elec@example.com',
      phone: '+91 98409 01234',
      area: 'Tambaram',
      address: '33 GST Road, Tambaram, Chennai',
      lat: 12.9249,
      lng: 80.1000,
      categorySlug: 'electrical',
      bio: 'Reliable neighborhood electrician for quick fuse repairs, ceiling fan installations, and MCB trip fixes.',
      exp: 10,
      minPrice: 200,
      maxPrice: 1500,
      rating: 4.6,
      reviewCount: 19,
      isVerified: true,
      services: [
        { title: 'Ceiling Fan Installation / Repair', price: 250, desc: 'Winding test, regulator installation, and ceiling hook mounting.' },
        { title: 'MCB & Main DB Box Repair', price: 450, desc: 'Troubleshooting trip issues and replacing faulty breakers.' }
      ]
    },
    {
      name: 'Apex Chill AC Technicians',
      email: 'apexchill@example.com',
      phone: '+91 98410 12345',
      area: 'Alwarpet',
      address: '14 CP Ramaswamy Road, Alwarpet, Chennai',
      lat: 13.0333,
      lng: 80.2483,
      categorySlug: 'ac-repair',
      bio: 'Daikin & Voltas certified technicians. Annual Maintenance Contracts (AMC), copper pipe leak soldering, and smart AC controls.',
      exp: 13,
      minPrice: 499,
      maxPrice: 4000,
      rating: 4.8,
      reviewCount: 43,
      isVerified: true,
      services: [
        { title: 'Comprehensive AC Service', price: 699, desc: 'Filter wash, drain tray clear, amperage check & outdoor coil wash.' },
        { title: 'Copper Pipe Leak Repair & Gas Charge', price: 2400, desc: 'Brazing leaks and vacuuming system for optimal cooling.' }
      ]
    },
    // Unverified pending provider for Admin verification panel
    {
      name: 'Ramesh New Age Plumbing (Pending Approval)',
      email: 'ramesh.new@example.com',
      phone: '+91 98416 78901',
      area: 'Kodambakkam',
      address: '5 Station Road, Kodambakkam, Chennai',
      lat: 13.0510,
      lng: 80.2200,
      categorySlug: 'plumbing',
      bio: 'Newly registered certified plumber looking to offer affordable sanitary fittings and pipe repairs.',
      exp: 4,
      minPrice: 200,
      maxPrice: 1000,
      rating: 5.0,
      reviewCount: 2,
      isVerified: false,
      services: [
        { title: 'Basin Sink Installation', price: 350, desc: 'Bottle trap and pillar cock faucet installation.' }
      ]
    }
  ];

  const createdProviders: any[] = [];

  for (const prov of providersRawData) {
    const user = await prisma.user.create({
      data: {
        name: prov.name,
        email: prov.email,
        password: defaultPassword,
        role: Role.PROVIDER,
        phone: prov.phone,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(prov.name)}`,
      },
    });

    const category = categoriesMap[prov.categorySlug];

    const profile = await prisma.providerProfile.create({
      data: {
        userId: user.id,
        businessName: prov.name,
        bio: prov.bio,
        experienceYears: prov.exp,
        address: prov.address,
        area: prov.area,
        city: 'Chennai',
        lat: prov.lat,
        lng: prov.lng,
        isVerified: prov.isVerified,
        isAvailable: true,
        rating: prov.rating,
        reviewCount: prov.reviewCount,
        workingHours: '8:30 AM - 8:00 PM',
        minPrice: prov.minPrice,
        maxPrice: prov.maxPrice,
      },
    });

    for (const svc of prov.services) {
      await prisma.service.create({
        data: {
          providerProfileId: profile.id,
          categoryId: category.id,
          title: svc.title,
          description: svc.desc,
          price: svc.price,
          durationEstimate: '1 - 2 hours',
        },
      });
    }

    createdProviders.push({ user, profile });
  }

  // 5. Create Sample Bookings & Reviews
  console.log('📦 Creating sample bookings & reviews...');
  const selvamProvider = createdProviders[0];
  const vetriProvider = createdProviders[1];
  const coolBreezeProvider = createdProviders[2];

  // Booking 1: Completed with review
  const booking1 = await prisma.booking.create({
    data: {
      customerId: customer1.id,
      providerId: selvamProvider.user.id,
      serviceTitle: 'Tap & Leak Fix',
      date: '2026-07-18',
      timeSlot: '10:00 AM - 11:30 AM',
      address: 'Block 4, Flat 3B, Lake View Apartments, T. Nagar, Chennai',
      issueDescription: 'Kitchen sink tap is leaking continuously near the joint valve.',
      status: BookingStatus.COMPLETED,
      totalPrice: 350,
    },
  });

  await prisma.review.create({
    data: {
      bookingId: booking1.id,
      customerId: customer1.id,
      providerProfileId: selvamProvider.profile.id,
      rating: 5,
      comment: 'Selvam arrived on time within 30 minutes! Replaced the faulty brass valve cleanly. Very polite and honest pricing.',
    },
  });

  // Booking 2: In Progress with Messages
  const booking2 = await prisma.booking.create({
    data: {
      customerId: customer1.id,
      providerId: coolBreezeProvider.user.id,
      serviceTitle: 'Jet Pump Foam Wash (Split AC)',
      date: '2026-07-21',
      timeSlot: '02:00 PM - 03:30 PM',
      address: 'Block 4, Flat 3B, Lake View Apartments, T. Nagar, Chennai',
      issueDescription: 'Master bedroom Daikin AC cooling has reduced and fan sounds noisy.',
      status: BookingStatus.IN_PROGRESS,
      totalPrice: 599,
    },
  });

  await prisma.message.createMany({
    data: [
      {
        bookingId: booking2.id,
        senderId: customer1.id,
        receiverId: coolBreezeProvider.user.id,
        content: 'Hi! Are you on your way for the AC foam wash service?',
        createdAt: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        bookingId: booking2.id,
        senderId: coolBreezeProvider.user.id,
        receiverId: customer1.id,
        content: 'Yes Anand sir! I am just passing Usman Road signal, reaching in 5 minutes.',
        createdAt: new Date(Date.now() - 1000 * 60 * 20),
      },
    ],
  });

  // Booking 3: Pending
  await prisma.booking.create({
    data: {
      customerId: customer2.id,
      providerId: vetriProvider.user.id,
      serviceTitle: 'Inverter & Battery Wiring',
      date: '2026-07-22',
      timeSlot: '11:00 AM - 12:30 PM',
      address: '77 Vijaya Nagar 1st Main Road, Velachery, Chennai',
      issueDescription: 'Bought a new Microtek 1050VA inverter. Need full DB board connection.',
      status: BookingStatus.PENDING,
      totalPrice: 800,
    },
  });

  // Favorites
  await prisma.favorite.create({
    data: {
      customerId: customer1.id,
      providerProfileId: selvamProvider.profile.id,
    },
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
