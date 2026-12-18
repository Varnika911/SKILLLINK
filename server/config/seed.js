import User from '../models/User.js';
import Worker from '../models/Worker.js';
import ServiceCategory from '../models/ServiceCategory.js';
import Booking from '../models/Booking.js';
import Quotation from '../models/Quotation.js';
import Payment from '../models/Payment.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';
import Message from '../models/Message.js';
import Dispute from '../models/Dispute.js';
import Promotion from '../models/Promotion.js';

const DEFAULT_CATEGORIES = [
  { name: 'Electrician', slug: 'electrician', icon: 'Zap', basePrice: 349, description: 'Wiring, circuit breakers, ceiling fans, switchboards, and electrical safety inspections.' },
  { name: 'Plumber', slug: 'plumber', icon: 'Droplets', basePrice: 299, description: 'Pipe repairs, tap installations, drainage unclogging, and bathroom fittings.' },
  { name: 'Carpenter', slug: 'carpenter', icon: 'Hammer', basePrice: 399, description: 'Custom furniture, door locks, cabinet repairs, and modular woodwork.' },
  { name: 'Painter', slug: 'painter', icon: 'Paintbrush', basePrice: 499, description: 'Interior and exterior wall painting, waterproofing, and texture finishes.' },
  { name: 'Cleaning Services', slug: 'cleaning-services', icon: 'Sparkles', basePrice: 599, description: 'Deep home cleaning, kitchen sanitization, sofa & carpet shampooing.' },
  { name: 'AC Repair', slug: 'ac-repair', icon: 'Wind', basePrice: 449, description: 'Split & window AC servicing, gas refilling, installation, and cooling diagnostics.' },
  { name: 'Appliance Repair', slug: 'appliance-repair', icon: 'Cpu', basePrice: 349, description: 'Washing machine, refrigerator, microwave, and water purifier repairs.' },
  { name: 'Home Maintenance', slug: 'home-maintenance', icon: 'Wrench', basePrice: 299, description: 'General handyman tasks, drilling, wall mounting, and minor household fixes.' },
  { name: 'Beauty Services', slug: 'beauty-services', icon: 'Scissors', basePrice: 699, description: 'At-home salon grooming, skincare facials, hairstyling, and wellness care.' },
  { name: 'Gardening', slug: 'gardening', icon: 'Sprout', basePrice: 399, description: 'Lawn mowing, balcony garden setup, pruning, and plant health care.' },
  { name: 'Vehicle Repair', slug: 'vehicle-repair', icon: 'Car', basePrice: 499, description: 'On-spot car & bike diagnostics, battery replacement, and periodic servicing.' },
  { name: 'Other Services', slug: 'other-services', icon: 'Briefcase', basePrice: 299, description: 'Specialized custom home and commercial service requests.' }
];

export const seedDatabase = async () => {
  try {
    const existingCats = await ServiceCategory.countDocuments();
    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingCats > 0 && existingAdmin) {
      return;
    }

    console.log('Seeding initial SkillLink database...');

    let admin = existingAdmin;
    if (!admin) {
      admin = await User.create({
        name: 'SkillLink Admin',
        email: 'admin@skilllink.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '+91 9800000001',
        location: { address: 'MG Road HQ', city: 'Bengaluru', state: 'Karnataka', pincode: '560001' }
      });
    }

    const categories = [];
    for (const cat of DEFAULT_CATEGORIES) {
      let existing = await ServiceCategory.findOne({ slug: cat.slug });
      if (!existing) {
        existing = await ServiceCategory.create({ ...cat, createdBy: admin._id });
      }
      categories.push(existing);
    }

    const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

    const existingUsers = await User.countDocuments({ role: { $ne: 'admin' } });
    if (existingUsers > 0) {
      // Backfill GPS coordinates for seeded workers/bookings if missing
      const geoByCity = {
        Bengaluru: { lat: 12.9352, lng: 77.6245 },
        Mumbai: { lat: 19.1136, lng: 72.8697 }
      };
      const workersMissingGeo = await Worker.find({ $or: [{ 'geo.lat': null }, { geo: { $exists: false } }] });
      for (const w of workersMissingGeo) {
        const base = geoByCity[w.primaryCity] || { lat: 12.9716, lng: 77.5946 };
        const jitter = ((w._id.toString().charCodeAt(23) % 7) - 3) * 0.012;
        w.geo = { lat: Number((base.lat + jitter).toFixed(4)), lng: Number((base.lng - jitter).toFixed(4)) };
        await w.save();
      }
      const bookingsMissingGeo = await Booking.find({ $or: [{ 'serviceLocation.geo.lat': null }, { 'serviceLocation.geo': { $exists: false } }] });
      for (const b of bookingsMissingGeo) {
        const base = geoByCity[b.serviceLocation?.city] || { lat: 12.9784, lng: 77.6408 };
        b.serviceLocation.geo = { lat: base.lat, lng: base.lng };
        await b.save();
      }
      return;
    }

    const customer1 = await User.create({
      name: 'Aarav Sharma',
      email: 'customer@skilllink.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 9876543210',
      location: { address: '42 Indiranagar 100ft Rd', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' }
    });

    const customer2 = await User.create({
      name: 'Priya Nair',
      email: 'priya@skilllink.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 9876543211',
      location: { address: '18 Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' }
    });

    const workerSpecs = [
      {
        user: {
          name: 'Rajesh Kumar',
          email: 'worker@skilllink.com',
          password: 'Worker@123',
          role: 'worker',
          phone: '+91 9811111101',
          location: { address: 'Koramangala 4th Block', city: 'Bengaluru', state: 'Karnataka', pincode: '560034' }
        },
        profile: {
          headline: 'Master Licensed Electrician & Smart Home Specialist',
          bio: '10+ years resolving residential & commercial electrical faults, MCB upgrades, inverter wiring, and smart home automation with zero safety compromises.',
          skills: ['House Wiring', 'MCB & Panel Repair', 'Smart Switches', 'Inverter Setup'],
          categories: [catBySlug['electrician']._id, catBySlug['home-maintenance']._id],
          experienceYears: 10,
          hourlyRate: 450,
          primaryCity: 'Bengaluru',
          geo: { lat: 12.9352, lng: 77.6245 },
          serviceLocations: ['Bengaluru', 'Koramangala', 'Indiranagar', 'HSR Layout'],
          serviceRadiusKm: 20,
          availability: 'Available',
          verificationStatus: 'Approved',
          isVerified: true,
          verifiedAt: new Date(),
          verifiedBy: admin._id,
          averageRating: 4.9,
          totalReviews: 2,
          completedJobsCount: 38,
          totalEarnings: 24800,
          documents: [
            { title: 'Government ID Card', docType: 'Government ID', fileUrl: '/uploads/sample-id.png', fileName: 'govt-id.png', status: 'Verified' },
            { title: 'Wireman License #KA-8821', docType: 'License', fileUrl: '/uploads/sample-license.png', fileName: 'license.png', status: 'Verified' }
          ]
        }
      },
      {
        user: {
          name: 'Vikram Patel',
          email: 'vikram.plumber@skilllink.com',
          password: 'Worker@123',
          role: 'worker',
          phone: '+91 9811111102',
          location: { address: 'Jayanagar 3rd Block', city: 'Bengaluru', state: 'Karnataka', pincode: '560011' }
        },
        profile: {
          headline: 'Certified Plumbing & Leak Detection Expert',
          bio: 'Fast, clean plumbing installations, concealed pipe leak detection, overhead tank automation, and bathroom remodeling.',
          skills: ['Leak Detection', 'Pipe Fitting', 'Bathroom Fixtures', 'Water Motor Repair'],
          categories: [catBySlug['plumber']._id, catBySlug['home-maintenance']._id],
          experienceYears: 7,
          hourlyRate: 380,
          primaryCity: 'Bengaluru',
          geo: { lat: 12.9308, lng: 77.5838 },
          serviceLocations: ['Bengaluru', 'Jayanagar', 'JP Nagar', 'Indiranagar'],
          serviceRadiusKm: 18,
          availability: 'Available',
          verificationStatus: 'Approved',
          isVerified: true,
          verifiedAt: new Date(),
          verifiedBy: admin._id,
          averageRating: 4.7,
          totalReviews: 1,
          completedJobsCount: 24,
          totalEarnings: 16400,
          documents: [
            { title: 'National ID Proof', docType: 'Government ID', fileUrl: '/uploads/sample-id.png', fileName: 'id.png', status: 'Verified' }
          ]
        }
      },
      {
        user: {
          name: 'Suresh Verma',
          email: 'suresh.ac@skilllink.com',
          password: 'Worker@123',
          role: 'worker',
          phone: '+91 9811111103',
          location: { address: 'Andheri East', city: 'Mumbai', state: 'Maharashtra', pincode: '400069' }
        },
        profile: {
          headline: 'HVAC, Split AC & Home Appliance Technician',
          bio: 'Trained HVAC technician specializing in inverter AC diagnostics, PCB repair, jet-pump deep servicing, and refrigerator maintenance.',
          skills: ['Split AC Service', 'Gas Refill', 'Refrigerator Repair', 'Washing Machine PCB'],
          categories: [catBySlug['ac-repair']._id, catBySlug['appliance-repair']._id],
          experienceYears: 8,
          hourlyRate: 500,
          primaryCity: 'Mumbai',
          geo: { lat: 19.1136, lng: 72.8697 },
          serviceLocations: ['Mumbai', 'Andheri', 'Bandra', 'Powai'],
          serviceRadiusKm: 25,
          availability: 'Available',
          verificationStatus: 'Approved',
          isVerified: true,
          verifiedAt: new Date(),
          verifiedBy: admin._id,
          averageRating: 4.8,
          totalReviews: 1,
          completedJobsCount: 31,
          totalEarnings: 29500,
          documents: [
            { title: 'HVAC Trade Certificate', docType: 'Trade Certificate', fileUrl: '/uploads/sample-cert.png', fileName: 'hvac-cert.png', status: 'Verified' }
          ]
        }
      },
      {
        user: {
          name: 'Meena Deshmukh',
          email: 'meena.clean@skilllink.com',
          password: 'Worker@123',
          role: 'worker',
          phone: '+91 9811111104',
          location: { address: 'Whitefield Main Rd', city: 'Bengaluru', state: 'Karnataka', pincode: '560066' }
        },
        profile: {
          headline: 'Eco-Safe Deep Home Cleaning & Sanitization Pro',
          bio: 'Thorough deep cleaning using eco-friendly solutions for kitchens, upholstery, marble polishing, and move-in readiness.',
          skills: ['Deep Cleaning', 'Sofa Shampooing', 'Kitchen Degreasing', 'Sanitization'],
          categories: [catBySlug['cleaning-services']._id, catBySlug['gardening']._id],
          experienceYears: 5,
          hourlyRate: 400,
          primaryCity: 'Bengaluru',
          geo: { lat: 12.9698, lng: 77.75 },
          serviceLocations: ['Bengaluru', 'Whitefield', 'Marathahalli', 'Indiranagar'],
          serviceRadiusKm: 20,
          availability: 'Available',
          verificationStatus: 'Approved',
          isVerified: true,
          verifiedAt: new Date(),
          verifiedBy: admin._id,
          averageRating: 4.9,
          totalReviews: 1,
          completedJobsCount: 19,
          totalEarnings: 14200,
          documents: [
            { title: 'Identity Proof', docType: 'Government ID', fileUrl: '/uploads/sample-id.png', fileName: 'id.png', status: 'Verified' }
          ]
        }
      },
      {
        user: {
          name: 'Arjun Mehta',
          email: 'arjun.carpenter@skilllink.com',
          password: 'Worker@123',
          role: 'worker',
          phone: '+91 9811111105',
          location: { address: 'HSR Layout Sector 2', city: 'Bengaluru', state: 'Karnataka', pincode: '560102' }
        },
        profile: {
          headline: 'Custom Woodwork, Hinges & Modular Furniture Craftsman',
          bio: 'Precision carpentry for wardrobes, modular kitchen alignment, smart door lock installation, and custom shelving.',
          skills: ['Modular Kitchens', 'Smart Door Locks', 'Wardrobe Repair', 'Polishing'],
          categories: [catBySlug['carpenter']._id, catBySlug['painter']._id],
          experienceYears: 6,
          hourlyRate: 420,
          primaryCity: 'Bengaluru',
          geo: { lat: 12.9121, lng: 77.6446 },
          serviceLocations: ['Bengaluru', 'HSR Layout', 'BTM Layout'],
          serviceRadiusKm: 15,
          availability: 'Available',
          verificationStatus: 'Under Review',
          isVerified: false,
          documents: [
            { title: 'Government ID Card', docType: 'Government ID', fileUrl: '/uploads/sample-id.png', fileName: 'arjun-id.png', status: 'Pending' }
          ]
        }
      }
    ];

    const workers = [];
    for (const spec of workerSpecs) {
      const u = await User.create(spec.user);
      const w = await Worker.create({ user: u._id, ...spec.profile });
      workers.push({ user: u, worker: w });
    }

    const rajesh = workers[0];
    const vikram = workers[1];
    const suresh = workers[2];
    const meena = workers[3];

    // 1. Completed Booking with Payment & Review
    const completedBooking = await Booking.create({
      customer: customer1._id,
      worker: rajesh.worker._id,
      workerUser: rajesh.user._id,
      category: catBySlug['electrician']._id,
      title: 'Main MCB Distribution Board Upgrade & Earthing Check',
      description: 'Need replacement of tripping 32A main isolator and complete earthing resistance check for a 3BHK apartment.',
      serviceLocation: { address: '42 Indiranagar 100ft Rd', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
      preferredDate: new Date(Date.now() - 5 * 86400000),
      preferredTime: '10:30 AM',
      budget: 1800,
      status: 'Completed',
      agreedPrice: 1650,
      workerAccepted: true,
      workerMarkedComplete: true,
      customerConfirmedCompletion: true,
      paymentStatus: 'Paid',
      startedAt: new Date(Date.now() - 5 * 86400000),
      completedAt: new Date(Date.now() - 4 * 86400000),
      progressNotes: [
        { note: 'Booking confirmed and parts sourced', status: 'Confirmed', updatedBy: rajesh.user._id },
        { note: 'Started MCB replacement and load balancing', status: 'In Progress', updatedBy: rajesh.user._id },
        { note: 'Tested all circuits and earthing verified', status: 'Completed', updatedBy: rajesh.user._id }
      ]
    });

    const q1 = await Quotation.create({
      booking: completedBooking._id,
      worker: rajesh.worker._id,
      workerUser: rajesh.user._id,
      customer: customer1._id,
      proposedPrice: 1450,
      additionalCharges: 200,
      estimatedCompletionTime: '2.5 hours',
      workDescription: 'Includes Havells 40A isolator replacement, busbar tightening, and digital earth tester report.',
      validUntil: new Date(Date.now() + 7 * 86400000),
      status: 'Accepted'
    });
    completedBooking.acceptedQuotation = q1._id;
    await completedBooking.save();

    await Payment.create({
      booking: completedBooking._id,
      customer: customer1._id,
      worker: rajesh.worker._id,
      workerUser: rajesh.user._id,
      amount: 1650,
      discountAmount: 150,
      promoCode: 'SKILL150',
      platformFee: 75,
      finalAmount: 1500,
      workerPayout: 1425,
      paymentMethod: 'Online',
      gateway: 'MockRazorpay',
      status: 'Completed',
      razorpayOrderId: 'order_mock_seed_001',
      razorpayPaymentId: 'pay_mock_seed_001',
      paidAt: new Date(Date.now() - 4 * 86400000)
    });

    await Review.create({
      booking: completedBooking._id,
      customer: customer1._id,
      worker: rajesh.worker._id,
      workerUser: rajesh.user._id,
      rating: 5,
      comment: 'Rajesh arrived right on time, diagnosed the neutral fault immediately, and left the panel spotless.'
    });

    // 2. Active In-Progress Booking
    const inProgressBooking = await Booking.create({
      customer: customer1._id,
      worker: vikram.worker._id,
      workerUser: vikram.user._id,
      category: catBySlug['plumber']._id,
      title: 'Kitchen Sink Trap Replacement & Bathroom Mixer Repair',
      description: 'Under-sink PVC trap is leaking and master bathroom diverter cartridge needs replacement.',
      serviceLocation: { address: '42 Indiranagar 100ft Rd', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
      preferredDate: new Date(Date.now() + 86400000),
      preferredTime: '02:00 PM',
      budget: 1200,
      status: 'In Progress',
      agreedPrice: 1100,
      workerAccepted: true,
      startedAt: new Date(),
      progressNotes: [
        { note: 'Worker en route with genuine Jaquar cartridge', status: 'Confirmed', updatedBy: vikram.user._id },
        { note: 'Sink trap replaced; installing bathroom diverter now', status: 'In Progress', updatedBy: vikram.user._id }
      ]
    });

    const q2 = await Quotation.create({
      booking: inProgressBooking._id,
      worker: vikram.worker._id,
      workerUser: vikram.user._id,
      customer: customer1._id,
      proposedPrice: 950,
      additionalCharges: 150,
      estimatedCompletionTime: '1.5 hours',
      workDescription: 'Full trap replacement with silicone sealing and diverter servicing.',
      validUntil: new Date(Date.now() + 5 * 86400000),
      status: 'Accepted'
    });
    inProgressBooking.acceptedQuotation = q2._id;
    await inProgressBooking.save();

    await Message.insertMany([
      {
        booking: inProgressBooking._id,
        sender: customer1._id,
        recipient: vikram.user._id,
        content: 'Hi Vikram, please bring a standard 40mm bottle trap if possible.',
        isRead: true,
        readAt: new Date()
      },
      {
        booking: inProgressBooking._id,
        sender: vikram.user._id,
        recipient: customer1._id,
        content: 'Sure Aarav, I have both the 40mm trap and PTFE sealant ready. Reaching in 15 mins.',
        isRead: false
      }
    ]);

    // 3. Booking with Quotations Received
    const quotedBooking = await Booking.create({
      customer: customer1._id,
      category: catBySlug['cleaning-services']._id,
      title: '3BHK Deep Kitchen & Balcony Pressure Cleaning',
      description: 'Need chimney exterior degreasing, tile grout scrubbing, and balcony floor wash.',
      serviceLocation: { address: '42 Indiranagar 100ft Rd', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
      preferredDate: new Date(Date.now() + 3 * 86400000),
      preferredTime: '11:00 AM',
      budget: 2500,
      status: 'Quotation Received'
    });

    await Quotation.create({
      booking: quotedBooking._id,
      worker: meena.worker._id,
      workerUser: meena.user._id,
      customer: customer1._id,
      proposedPrice: 2100,
      additionalCharges: 100,
      estimatedCompletionTime: '4 hours',
      workDescription: 'Two-person team with steam sanitizer and eco-safe degreaser.',
      validUntil: new Date(Date.now() + 6 * 86400000),
      status: 'Pending'
    });

    // 4. Open Pending Job Request for Workers to bid on
    await Booking.create({
      customer: customer2._id,
      category: catBySlug['ac-repair']._id,
      title: '1.5 Ton Split AC Jet Servicing & Cooling Check',
      description: 'AC airflow has dropped in the master bedroom. Needs indoor/outdoor jet wash and gas pressure test.',
      serviceLocation: { address: '18 Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
      preferredDate: new Date(Date.now() + 2 * 86400000),
      preferredTime: '04:00 PM',
      budget: 1400,
      status: 'Pending'
    });

    // 5. Seed another completed job for Dispute demonstration
    const disputeBooking = await Booking.create({
      customer: customer2._id,
      worker: suresh.worker._id,
      workerUser: suresh.user._id,
      category: catBySlug['appliance-repair']._id,
      title: 'Front-Load Washing Machine Drain Pump Replacement',
      description: 'Machine shows E20 error and refuses to spin dry.',
      serviceLocation: { address: '18 Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
      preferredDate: new Date(Date.now() - 2 * 86400000),
      preferredTime: '01:00 PM',
      budget: 2200,
      status: 'Disputed',
      agreedPrice: 2000,
      workerAccepted: true,
      workerMarkedComplete: true,
      paymentStatus: 'Paid'
    });

    await Dispute.create({
      booking: disputeBooking._id,
      raisedBy: customer2._id,
      againstUser: suresh.user._id,
      category: 'Service Quality',
      description: 'Drain error returned 12 hours after repair; requesting re-inspection under service warranty.',
      status: 'Open'
    });

    // 6. Promotions
    await Promotion.insertMany([
      {
        code: 'WELCOME20',
        title: '20% Off Your First SkillLink Booking',
        description: 'Save 20% up to ₹300 on any home service booking.',
        discountType: 'percentage',
        discountValue: 20,
        maxDiscount: 300,
        minOrderAmount: 500,
        validUntil: new Date(Date.now() + 90 * 86400000),
        usageLimit: 500,
        isActive: true,
        createdBy: admin._id
      },
      {
        code: 'SKILL150',
        title: 'Flat ₹150 Off',
        description: 'Flat ₹150 instant discount on bookings above ₹1000.',
        discountType: 'flat',
        discountValue: 150,
        maxDiscount: 150,
        minOrderAmount: 1000,
        validUntil: new Date(Date.now() + 60 * 86400000),
        usageLimit: 250,
        isActive: true,
        createdBy: admin._id
      }
    ]);

    // 7. Notifications
    await Notification.insertMany([
      {
        recipient: customer1._id,
        sender: meena.user._id,
        type: 'quotation',
        title: 'New Quotation Received',
        message: 'Meena Deshmukh submitted a quotation of ₹2,200 for "3BHK Deep Kitchen & Balcony Pressure Cleaning".',
        link: `/customer/bookings/${quotedBooking._id}/quotations`,
        relatedId: quotedBooking._id
      },
      {
        recipient: rajesh.user._id,
        sender: customer1._id,
        type: 'payment',
        title: 'Payment Credited',
        message: '₹1,425 payout credited for "Main MCB Distribution Board Upgrade & Earthing Check".',
        link: '/worker/earnings',
        relatedId: completedBooking._id
      },
      {
        recipient: admin._id,
        sender: workers[4].user._id,
        type: 'verification',
        title: 'Worker Verification Pending',
        message: 'Arjun Mehta submitted Government ID for verification review.',
        link: '/admin/verification',
        relatedId: workers[4].worker._id
      }
    ]);

    console.log('SkillLink database seeded successfully.');
  } catch (err) {
    console.error('Database seed warning:', err.message);
  }
};
