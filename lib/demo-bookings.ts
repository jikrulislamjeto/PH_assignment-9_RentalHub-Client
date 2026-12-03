import type { EquipmentBooking } from "@/types"

/**
 * Placeholder bookings for the customer dashboard UI.
 *
 * Replace this with the signed-in customer's bookings (filtered by `userId`)
 * once the bookings API is wired up. Equipment ids point at real seeded
 * listings so "View Equipment" links work today.
 */
export const DEMO_CUSTOMER_BOOKINGS: EquipmentBooking[] = [
  {
    id: "demo-booking-001",
    equipmentId: "6b0c5865037531797dde3597",
    equipmentName: "Wacker Neuson Plate Compactor",
    equipmentImage:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
    equipmentCategory: "Construction Equipment",
    equipmentBrand: "Wacker Neuson",
    equipmentModel: "BPU 2540",

    userId: "demo-customer",
    userName: "Demo Customer",
    userEmail: "demo.customer@rentalhub.test",
    contactNumber: "+880 1700-000000",
    deliveryAddress: "House 12, Road 5, Dhanmondi, Dhaka",

    ownerId: "demo-owner-001",
    ownerName: "Rahim Uddin",
    ownerEmail: "rahim@dhakamachinery.test",
    companyName: "Dhaka Machinery Co.",

    rentalType: "Daily",
    pricePerUnit: 65,
    quantity: 2,
    rentalUnits: 4,
    startDate: "2026-12-01T00:00:00.000Z",
    endDate: "2026-12-05T00:00:00.000Z",
    totalAmount: 520,
    notes: "Please deliver before 10 AM.",

    status: "Active",
    paymentStatus: "Paid",
    paymentMethod: "Stripe",
    transactionId: "txn_demo_001",
    createdAt: "2026-11-28T09:15:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "demo-booking-002",
    equipmentId: "6b0c5865037531797dde3590",
    equipmentName: "Canon EOS R5 Professional Camera",
    equipmentImage:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80",
    equipmentCategory: "Photography Equipment",
    equipmentBrand: "Canon",
    equipmentModel: "EOS R5",

    userId: "demo-customer",
    userName: "Demo Customer",
    userEmail: "demo.customer@rentalhub.test",
    contactNumber: "+880 1700-000000",
    deliveryAddress: "House 12, Road 5, Dhanmondi, Dhaka",

    ownerId: "demo-owner-002",
    ownerName: "Nusrat Jahan",
    ownerEmail: "nusrat@bengalrentals.test",
    companyName: "Bengal Equipment Rentals",

    rentalType: "Daily",
    pricePerUnit: 85,
    quantity: 1,
    rentalUnits: 3,
    startDate: "2026-11-10T00:00:00.000Z",
    endDate: "2026-11-13T00:00:00.000Z",
    totalAmount: 255,

    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "Stripe",
    transactionId: "txn_demo_002",
    createdAt: "2026-11-08T13:40:00.000Z",
    updatedAt: "2026-11-13T18:20:00.000Z",
  },
  {
    id: "demo-booking-003",
    equipmentId: "6b0c5865037531797dde3594",
    equipmentName: "Toyota Electric Reach Truck",
    equipmentImage:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
    equipmentCategory: "Material Handling",
    equipmentBrand: "Toyota",
    equipmentModel: "8FBE20",

    userId: "demo-customer",
    userName: "Demo Customer",
    userEmail: "demo.customer@rentalhub.test",
    contactNumber: "+880 1700-000000",
    deliveryAddress: "Plot 7, Tejgaon Industrial Area, Dhaka",

    ownerId: "demo-owner-003",
    ownerName: "Kamal Hossain",
    ownerEmail: "kamal@chittagongtools.test",
    companyName: "Chittagong Tools Ltd.",

    rentalType: "Daily",
    pricePerUnit: 110,
    quantity: 1,
    rentalUnits: 3,
    startDate: "2026-12-08T00:00:00.000Z",
    endDate: "2026-12-11T00:00:00.000Z",
    totalAmount: 330,
    notes: "Warehouse loading dock booking.",

    status: "Pending",
    paymentStatus: "Unpaid",
    createdAt: "2026-12-02T07:05:00.000Z",
    updatedAt: "2026-12-02T07:05:00.000Z",
  },
  {
    id: "demo-booking-004",
    equipmentId: "6b0c5865037531797dde3591",
    equipmentName: "Kubota L4508 Agricultural Tractor",
    equipmentImage:
      "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=600&q=80",
    equipmentCategory: "Agriculture Equipment",
    equipmentBrand: "Kubota",
    equipmentModel: "L4508",

    userId: "demo-customer",
    userName: "Demo Customer",
    userEmail: "demo.customer@rentalhub.test",
    contactNumber: "+880 1700-000000",
    deliveryAddress: "Savar, Dhaka",

    ownerId: "demo-owner-004",
    ownerName: "Abdul Karim",
    ownerEmail: "karim@agrifarm.test",
    companyName: "AgriFarm Solutions",

    rentalType: "Daily",
    pricePerUnit: 150,
    quantity: 1,
    rentalUnits: 7,
    startDate: "2026-12-06T00:00:00.000Z",
    endDate: "2026-12-13T00:00:00.000Z",
    totalAmount: 1050,

    status: "Confirmed",
    paymentStatus: "Paid",
    paymentMethod: "Stripe",
    transactionId: "txn_demo_004",
    createdAt: "2026-12-01T11:30:00.000Z",
    updatedAt: "2026-12-01T12:10:00.000Z",
  },
  {
    id: "demo-booking-005",
    equipmentId: "6b0c5865037531797dde3592",
    equipmentName: "Honda 15 kVA Portable Generator",
    equipmentImage:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
    equipmentCategory: "Power Equipment",
    equipmentBrand: "Honda",
    equipmentModel: "EU15i",

    userId: "demo-customer",
    userName: "Demo Customer",
    userEmail: "demo.customer@rentalhub.test",
    contactNumber: "+880 1700-000000",
    deliveryAddress: "Gulshan 2, Dhaka",

    ownerId: "demo-owner-005",
    ownerName: "Sabbir Ahmed",
    ownerEmail: "sabbir@powerhouse.test",
    companyName: "PowerHouse Rentals",

    rentalType: "Weekly",
    pricePerUnit: 450,
    quantity: 1,
    rentalUnits: 1,
    startDate: "2026-11-20T00:00:00.000Z",
    endDate: "2026-11-27T00:00:00.000Z",
    totalAmount: 450,
    notes: "Event backup power.",

    status: "Cancelled",
    paymentStatus: "Refunded",
    paymentMethod: "Stripe",
    transactionId: "txn_demo_005",
    createdAt: "2026-11-18T16:45:00.000Z",
    updatedAt: "2026-11-19T09:00:00.000Z",
  },
  {
    id: "demo-booking-006",
    equipmentId: "6b0c5865037531797dde3596",
    equipmentName: "Atlas Copco Air Compressor",
    equipmentImage:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80",
    equipmentCategory: "Industrial Equipment",
    equipmentBrand: "Atlas Copco",
    equipmentModel: "XAHS 186",

    userId: "demo-customer",
    userName: "Demo Customer",
    userEmail: "demo.customer@rentalhub.test",
    contactNumber: "+880 1700-000000",
    deliveryAddress: "Narayanganj",

    ownerId: "demo-owner-006",
    ownerName: "Farhana Akter",
    ownerEmail: "farhana@industrialair.test",
    companyName: "Industrial Air Systems",

    rentalType: "Daily",
    pricePerUnit: 200,
    quantity: 1,
    rentalUnits: 2,
    startDate: "2026-10-15T00:00:00.000Z",
    endDate: "2026-10-17T00:00:00.000Z",
    totalAmount: 400,

    status: "Completed",
    paymentStatus: "Paid",
    paymentMethod: "Cash",
    createdAt: "2026-10-12T10:20:00.000Z",
    updatedAt: "2026-10-17T17:30:00.000Z",
  },
]
