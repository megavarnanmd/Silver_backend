require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Customer = require('./models/Customer');
const Order = require('./models/Order');
const SilverRate = require('./models/SilverRate');
const StoreSettings = require('./models/StoreSettings');

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await Promise.all([
            User.deleteMany({}),
            Product.deleteMany({}),
            Customer.deleteMany({}),
            Order.deleteMany({}),
            SilverRate.deleteMany({}),
            StoreSettings.deleteMany({}),
        ]);
        console.log('Cleared existing data');

        // --- Users ---
        const users = await User.create([
            { email: 'admin@silverstore.com', password: 'admin123', name: 'Store Admin', role: 'admin', storeId: 'store1' },
            { email: 'staff@silverstore.com', password: 'staff123', name: 'Rahul (Staff)', role: 'staff', storeId: 'store1' },
        ]);
        console.log(`Seeded ${users.length} users`);

        // --- Products ---
        const products = await Product.create([
            { sku: 'SLV-RING-001', name: 'Classic Sterling Band', category: 'ring', gender: 'unisex', description: 'Timeless 925 sterling silver band ring with a polished finish. Perfect for everyday elegance.', images: [], pricingType: 'weight', weightGrams: 5.2, purity: 92.5, makingCharge: 12, variations: [{ label: 'Size', value: '6' }, { label: 'Size', value: '7' }, { label: 'Size', value: '8' }, { label: 'Size', value: '9' }], stock: 24, reorderLevel: 5, isActive: true, isFeatured: true },
            { sku: 'SLV-NECK-001', name: 'Herringbone Chain Necklace', category: 'necklace', gender: 'female', description: 'Luxurious 925 silver herringbone chain with a smooth, fluid drape. 18 inches long.', images: [], pricingType: 'weight', weightGrams: 15.8, purity: 92.5, makingCharge: 15, variations: [{ label: 'Length', value: '16"' }, { label: 'Length', value: '18"' }, { label: 'Length', value: '20"' }], stock: 12, reorderLevel: 3, isActive: true, isFeatured: true },
            { sku: 'SLV-BRAC-001', name: 'Geometric Cuff Bracelet', category: 'bracelet', gender: 'male', description: 'Bold geometric silver cuff bracelet with angular facets. Modern and striking.', images: [], pricingType: 'weight', weightGrams: 22.0, purity: 92.5, makingCharge: 18, variations: [{ label: 'Size', value: 'S' }, { label: 'Size', value: 'M' }, { label: 'Size', value: 'L' }], stock: 8, reorderLevel: 3, isActive: true, isFeatured: false },
            { sku: 'SLV-EAR-001', name: 'Teardrop Drop Earrings', category: 'earrings', gender: 'female', description: 'Elegant teardrop-shaped silver drop earrings with brushed finish.', images: [], pricingType: 'weight', weightGrams: 4.5, purity: 92.5, makingCharge: 20, variations: [], stock: 30, reorderLevel: 8, isActive: true, isFeatured: false },
            { sku: 'SLV-PEND-001', name: 'Crescent Moon Pendant', category: 'pendant', gender: 'female', description: 'Delicate crescent moon pendant in pure 999 silver, hung on a fine cable chain.', images: [], pricingType: 'weight', weightGrams: 3.8, purity: 99.9, makingCharge: 22, variations: [{ label: 'Chain', value: '16"' }, { label: 'Chain', value: '18"' }], stock: 3, reorderLevel: 5, isActive: true, isFeatured: true },
            { sku: 'SLV-CHAIN-001', name: 'Rope Chain Silver', category: 'chain', gender: 'unisex', description: 'Classic rope chain design in 925 sterling silver. Versatile and durable.', images: [], pricingType: 'weight', weightGrams: 12.0, purity: 92.5, makingCharge: 10, variations: [{ label: 'Length', value: '18"' }, { label: 'Length', value: '20"' }, { label: 'Length', value: '24"' }], stock: 18, reorderLevel: 5, isActive: true, isFeatured: false },
            { sku: 'SLV-RING-002', name: 'Oxidized Filigree Ring', category: 'ring', gender: 'female', description: 'Handcrafted oxidized ring with intricate filigree patterns. Vintage appeal.', images: [], pricingType: 'weight', weightGrams: 7.0, purity: 92.5, makingCharge: 25, variations: [{ label: 'Size', value: '6' }, { label: 'Size', value: '7' }, { label: 'Size', value: '8' }], stock: 0, reorderLevel: 3, isActive: true, isFeatured: false },
            { sku: 'SLV-NECK-002', name: 'Box Chain with Heart Locket', category: 'necklace', gender: 'female', description: 'Premium box chain with openable heart locket. Perfect keepsake gift.', images: [], pricingType: 'weight', weightGrams: 10.5, purity: 92.5, makingCharge: 20, variations: [{ label: 'Length', value: '16"' }, { label: 'Length', value: '18"' }], stock: 6, reorderLevel: 4, isActive: true, isFeatured: false },
            { sku: 'SLV-BRAC-002', name: 'Curb Link Bracelet', category: 'bracelet', gender: 'male', description: 'Heavy-duty curb link silver bracelet. Bold masculine design.', images: [], pricingType: 'weight', weightGrams: 30.0, purity: 92.5, makingCharge: 14, variations: [{ label: 'Size', value: 'M' }, { label: 'Size', value: 'L' }, { label: 'Size', value: 'XL' }], stock: 4, reorderLevel: 3, isActive: true, isFeatured: false },
            { sku: 'SLV-EAR-002', name: 'Silver Hoop Earrings', category: 'earrings', gender: 'female', description: 'Classic round hoop earrings in pure 999 silver. Lightweight and comfortable.', images: [], pricingType: 'weight', weightGrams: 6.2, purity: 99.9, makingCharge: 16, variations: [{ label: 'Diameter', value: '20mm' }, { label: 'Diameter', value: '30mm' }], stock: 15, reorderLevel: 5, isActive: true, isFeatured: false },
            { sku: 'SLV-RING-003', name: 'Hammered Wide Band', category: 'ring', gender: 'male', description: 'Wide band ring with hand-hammered texture. Statement piece.', images: [], pricingType: 'fixed', fixedPrice: 1499, weightGrams: 9.5, purity: 92.5, makingCharge: 0, variations: [{ label: 'Size', value: '7' }, { label: 'Size', value: '8' }, { label: 'Size', value: '9' }, { label: 'Size', value: '10' }], stock: 10, reorderLevel: 3, isActive: true, isFeatured: false },
            { sku: 'SLV-PEND-002', name: 'Om Symbol Pendant', category: 'pendant', gender: 'unisex', description: 'Sacred Om symbol pendant in 925 sterling silver. Spiritual and elegant.', images: [], pricingType: 'weight', weightGrams: 5.0, purity: 92.5, makingCharge: 18, variations: [{ label: 'Chain', value: '18"' }, { label: 'Chain', value: '20"' }], stock: 20, reorderLevel: 5, isActive: true, isFeatured: false },
        ]);
        console.log(`Seeded ${products.length} products`);

        // --- Customers ---
        const customers = await Customer.create([
            { name: 'Priya Sharma', email: 'priya.sharma@email.com', phone: '+91 98765 43210', address: '45, MG Road, Bengaluru, Karnataka 560001', loyaltyPoints: 342, totalSpend: 28500, tier: 'gold', totalOrders: 12, joinDate: '2025-03-15T10:00:00Z', lastPurchase: '2026-02-20T14:30:00Z', pointsHistory: [{ date: '2026-02-20', type: 'earned', points: 45, orderId: 'ORD-20260220-001', note: 'Purchase' }] },
            { name: 'Rajesh Kumar', email: 'rajesh.k@email.com', phone: '+91 87654 32109', address: '12, Nehru Street, Chennai, Tamil Nadu 600001', loyaltyPoints: 156, totalSpend: 12800, tier: 'silver', totalOrders: 6, joinDate: '2025-06-20T10:00:00Z', lastPurchase: '2026-02-10T11:00:00Z', pointsHistory: [{ date: '2026-02-10', type: 'earned', points: 32, orderId: 'ORD-20260210-003', note: 'Purchase' }] },
            { name: 'Ananya Patel', email: 'ananya.p@email.com', phone: '+91 76543 21098', address: '78, CG Road, Ahmedabad, Gujarat 380009', loyaltyPoints: 28, totalSpend: 3200, tier: 'bronze', totalOrders: 2, joinDate: '2025-12-01T10:00:00Z', lastPurchase: '2026-01-28T16:45:00Z', pointsHistory: [{ date: '2026-01-28', type: 'earned', points: 18, orderId: 'ORD-20260128-004', note: 'Purchase' }] },
            { name: 'Meera Reddy', email: 'meera.r@email.com', phone: '+91 65432 10987', address: '34, Banjara Hills, Hyderabad, Telangana 500034', loyaltyPoints: 520, totalSpend: 45000, tier: 'gold', totalOrders: 18, joinDate: '2025-01-10T10:00:00Z', lastPurchase: '2026-02-28T09:15:00Z', pointsHistory: [] },
            { name: 'Amit Singh', email: 'amit.s@email.com', phone: '+91 54321 09876', address: '56, Connaught Place, New Delhi, Delhi 110001', loyaltyPoints: 88, totalSpend: 7600, tier: 'silver', totalOrders: 4, joinDate: '2025-08-15T10:00:00Z', lastPurchase: '2026-02-05T13:20:00Z', pointsHistory: [] },
        ]);
        console.log(`Seeded ${customers.length} customers`);

        // --- Orders (reference real product and customer IDs) ---
        const orders = await Order.create([
            {
                orderId: 'ORD-20260220-001', customerId: customers[0]._id, customerName: 'Priya Sharma', customerPhone: '+91 98765 43210', customerEmail: 'priya.sharma@email.com',
                items: [
                    { productId: products[0]._id, name: 'Classic Sterling Band', sku: 'SLV-RING-001', quantity: 1, weightGrams: 5.2, purity: 92.5, silverRateAtOrder: 92.50, makingCharge: 12, variation: 'Size 7', unitPrice: 555.32, gst: 16.66, total: 571.98 },
                    { productId: products[3]._id, name: 'Teardrop Drop Earrings', sku: 'SLV-EAR-001', quantity: 1, weightGrams: 4.5, purity: 92.5, silverRateAtOrder: 92.50, makingCharge: 20, variation: '', unitPrice: 461.63, gst: 13.85, total: 475.48 },
                ],
                subtotal: 1016.95, gstTotal: 30.51, grandTotal: 1047.46, status: 'delivered', silverRateAtOrder: 92.50,
                createdAt: '2026-02-20T14:30:00Z', updatedAt: '2026-02-22T10:00:00Z',
            },
            {
                orderId: 'ORD-20260228-002', customerId: customers[3]._id, customerName: 'Meera Reddy', customerPhone: '+91 65432 10987', customerEmail: 'meera.r@email.com',
                items: [
                    { productId: products[1]._id, name: 'Herringbone Chain Necklace', sku: 'SLV-NECK-001', quantity: 1, weightGrams: 15.8, purity: 92.5, silverRateAtOrder: 93.00, makingCharge: 15, variation: '18"', unitPrice: 1554.44, gst: 46.63, total: 1601.07 },
                ],
                subtotal: 1554.44, gstTotal: 46.63, loyaltyPointsRedeemed: 50, loyaltyDiscount: 12.50, grandTotal: 1588.57, status: 'ready', silverRateAtOrder: 93.00,
                createdAt: '2026-02-28T09:15:00Z', updatedAt: '2026-02-28T14:00:00Z',
            },
            {
                orderId: 'ORD-20260301-003', customerId: customers[1]._id, customerName: 'Rajesh Kumar', customerPhone: '+91 87654 32109', customerEmail: 'rajesh.k@email.com',
                items: [
                    { productId: products[2]._id, name: 'Geometric Cuff Bracelet', sku: 'SLV-BRAC-001', quantity: 1, weightGrams: 22.0, purity: 92.5, silverRateAtOrder: 92.50, makingCharge: 18, variation: 'M', unitPrice: 2222.50, gst: 66.68, total: 2289.18 },
                ],
                subtotal: 2222.50, gstTotal: 66.68, grandTotal: 2289.18, status: 'confirmed', silverRateAtOrder: 92.50,
                createdAt: '2026-03-01T10:30:00Z', updatedAt: '2026-03-01T11:00:00Z',
            },
            {
                orderId: 'ORD-20260302-004', customerId: customers[2]._id, customerName: 'Ananya Patel', customerPhone: '+91 76543 21098', customerEmail: 'ananya.p@email.com',
                items: [
                    { productId: products[4]._id, name: 'Crescent Moon Pendant', sku: 'SLV-PEND-001', quantity: 1, weightGrams: 3.8, purity: 99.9, silverRateAtOrder: 92.50, makingCharge: 22, variation: '18"', unitPrice: 428.78, gst: 12.86, total: 441.64 },
                ],
                subtotal: 428.78, gstTotal: 12.86, grandTotal: 441.64, status: 'pending', silverRateAtOrder: 92.50,
                createdAt: '2026-03-02T16:45:00Z', updatedAt: '2026-03-02T16:45:00Z',
            },
            {
                orderId: 'ORD-20260225-005', customerId: customers[4]._id, customerName: 'Amit Singh', customerPhone: '+91 54321 09876', customerEmail: 'amit.s@email.com',
                items: [
                    { productId: products[5]._id, name: 'Rope Chain Silver', sku: 'SLV-CHAIN-001', quantity: 1, weightGrams: 12.0, purity: 92.5, silverRateAtOrder: 91.75, makingCharge: 10, variation: '20"', unitPrice: 1092.32, gst: 32.77, total: 1125.09 },
                    { productId: products[11]._id, name: 'Om Symbol Pendant', sku: 'SLV-PEND-002', quantity: 1, weightGrams: 5.0, purity: 92.5, silverRateAtOrder: 91.75, makingCharge: 18, variation: '18"', unitPrice: 501.38, gst: 15.04, total: 516.42 },
                ],
                subtotal: 1593.70, gstTotal: 47.81, grandTotal: 1641.51, status: 'dispatched', silverRateAtOrder: 91.75,
                createdAt: '2026-02-25T13:20:00Z', updatedAt: '2026-02-27T09:00:00Z',
            },
            {
                orderId: 'ORD-20260210-006', customerId: customers[0]._id, customerName: 'Priya Sharma', customerPhone: '+91 98765 43210', customerEmail: 'priya.sharma@email.com',
                items: [
                    { productId: products[7]._id, name: 'Box Chain with Heart Locket', sku: 'SLV-NECK-002', quantity: 1, weightGrams: 10.5, purity: 92.5, silverRateAtOrder: 90.00, makingCharge: 20, variation: '18"', unitPrice: 1049.63, gst: 31.49, total: 1081.12 },
                ],
                subtotal: 1049.63, gstTotal: 31.49, grandTotal: 1081.12, status: 'cancelled', silverRateAtOrder: 90.00,
                createdAt: '2026-02-10T11:00:00Z', updatedAt: '2026-02-11T09:00:00Z',
            },
        ]);
        console.log(`Seeded ${orders.length} orders`);

        // --- Silver Rate ---
        await SilverRate.create({ ratePerGram: 92.50, source: 'api', gstPercent: 3 });
        console.log('Seeded silver rate');

        // --- Store Settings ---
        await StoreSettings.create({
            name: 'Radha Velli Mahaal',
            tagline: "Perundurai's Finest Silver Jewellery",
            address: '132, Kunnathur Nall Road, Perundurai, Tamil Nadu – 638052',
            phone: '+91 98657 23388',
            email: 'info@radhavellimahaal.com',
            gstNumber: '33AABCR1234F1ZG',
            returnPolicy: 'Exchange within 7 days of purchase with original invoice. No cash refunds.',
        });
        console.log('Seeded store settings');

        console.log('\n✅ Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seed();
