/**
 * Seed default size guide data into MongoDB
 * Run: node seedSizeGuides.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const SizeGuide = require('./models/SizeGuide');

const DATA = [
    {
        category: 'ring', displayName: 'Rings', icon: 'ruler',
        steps: ['Wrap a thin strip of paper around the base of your finger.', 'Mark where the paper overlaps.', 'Measure the length in mm — that is your circumference.', 'Match to the size chart below.'],
        tips: ['Measure at the end of the day when fingers are largest.', 'If between sizes, go one size up.', 'Wide band rings need ½ size larger.'],
        sizeChart: [
            { label: 'XS', us: '4', uk: 'H', eu: '46.8', circumference: '46.8 mm', diameter: '14.9 mm', isPopular: false },
            { label: 'S', us: '5', uk: 'J½', eu: '49.3', circumference: '49.3 mm', diameter: '15.7 mm', isPopular: false },
            { label: 'M', us: '6', uk: 'L½', eu: '51.9', circumference: '51.9 mm', diameter: '16.5 mm', isPopular: true },
            { label: 'M+', us: '7', uk: 'N½', eu: '54.4', circumference: '54.4 mm', diameter: '17.3 mm', isPopular: true },
            { label: 'L', us: '8', uk: 'P½', eu: '57.0', circumference: '57.0 mm', diameter: '18.1 mm', isPopular: true },
            { label: 'L+', us: '9', uk: 'R½', eu: '59.5', circumference: '59.5 mm', diameter: '18.9 mm', isPopular: false },
            { label: 'XL', us: '10', uk: 'T½', eu: '62.1', circumference: '62.1 mm', diameter: '19.8 mm', isPopular: false },
        ],
    },
    {
        category: 'necklace', displayName: 'Necklaces', icon: 'ruler',
        steps: ['Use a flexible tape measure around your neck.', 'Add 2–4 inches for comfort.', 'Match to chart for desired style length.'],
        tips: ['Choker = 14–16″, Princess = 17–19″, Matinee = 20–24″', 'Consider neckline when choosing length.'],
        sizeChart: [
            { label: 'Choker', us: '14"', uk: '36 cm', eu: '36 cm', length: '14 in / 36 cm', isPopular: false },
            { label: 'Short', us: '16"', uk: '41 cm', eu: '41 cm', length: '16 in / 41 cm', isPopular: true },
            { label: 'Princess', us: '18"', uk: '46 cm', eu: '46 cm', length: '18 in / 46 cm', isPopular: true },
            { label: 'Matinee', us: '20"', uk: '51 cm', eu: '51 cm', length: '20 in / 51 cm', isPopular: false },
            { label: 'Long', us: '24"', uk: '61 cm', eu: '61 cm', length: '24 in / 61 cm', isPopular: false },
        ],
    },
    {
        category: 'bracelet', displayName: 'Bracelets', icon: 'ruler',
        steps: ['Measure around your wrist with a tape or string.', 'Add ½ to 1 inch for comfort.', 'Match to chart below.'],
        tips: ['Snug fit = add ¼ inch. Comfort fit = add ½ inch. Loose = add 1 inch.', 'Measure your dominant hand wrist — it is slightly larger.'],
        sizeChart: [
            { label: 'XS', us: '6"', uk: '15 cm', eu: '15 cm', circumference: '6 in / 15 cm', isPopular: false },
            { label: 'S', us: '6.5"', uk: '16.5 cm', eu: '16.5 cm', circumference: '6.5 in / 16.5 cm', isPopular: true },
            { label: 'M', us: '7"', uk: '18 cm', eu: '18 cm', circumference: '7 in / 18 cm', isPopular: true },
            { label: 'L', us: '7.5"', uk: '19 cm', eu: '19 cm', circumference: '7.5 in / 19 cm', isPopular: true },
            { label: 'XL', us: '8"', uk: '20 cm', eu: '20 cm', circumference: '8 in / 20 cm', isPopular: false },
        ],
    },
    {
        category: 'bangle', displayName: 'Bangles', icon: 'ruler',
        steps: ['Close your fingers together as if putting on a bangle.', 'Measure around the widest part of your hand.', 'Divide measurement by 3.14 to get inner diameter.'],
        tips: ['Indian bangle sizes: 2-2 = XS, 2-4 = S, 2-6 = M, 2-8 = L, 2-10 = XL', 'If between sizes, go one size up.'],
        sizeChart: [
            { label: '2-2', us: 'XS', uk: '56 mm', eu: '56 mm', innerDia: '56 mm', circumference: '176 mm', isPopular: false },
            { label: '2-4', us: 'S', uk: '60 mm', eu: '60 mm', innerDia: '60 mm', circumference: '188 mm', isPopular: true },
            { label: '2-6', us: 'M', uk: '64 mm', eu: '64 mm', innerDia: '64 mm', circumference: '201 mm', isPopular: true },
            { label: '2-8', us: 'L', uk: '68 mm', eu: '68 mm', innerDia: '68 mm', circumference: '213 mm', isPopular: true },
            { label: '2-10', us: 'XL', uk: '72 mm', eu: '72 mm', innerDia: '72 mm', circumference: '226 mm', isPopular: false },
        ],
    },
    {
        category: 'anklet', displayName: 'Anklets', icon: 'ruler',
        steps: ['Wrap a tape or string around your ankle bone.', 'Add ½ to 1 inch for comfort.', 'Match to chart.'],
        tips: ['Standard anklet length is 9–10 inches.', 'Measure while standing for most accurate fit.'],
        sizeChart: [
            { label: 'S', us: '8"', uk: '20 cm', eu: '20 cm', circumference: '8 in / 20 cm', isPopular: false },
            { label: 'M', us: '9"', uk: '23 cm', eu: '23 cm', circumference: '9 in / 23 cm', isPopular: true },
            { label: 'Std', us: '10"', uk: '25 cm', eu: '25 cm', circumference: '10 in / 25 cm', isPopular: true },
            { label: 'L', us: '11"', uk: '28 cm', eu: '28 cm', circumference: '11 in / 28 cm', isPopular: false },
        ],
    },
    {
        category: 'chain', displayName: 'Chains', icon: 'ruler',
        steps: ['Decide where you want the chain to sit.', 'Use a string to try different lengths.', 'Measure flat and match to chart.'],
        tips: ["Most popular men's chain: 20–22 inches.", "Women's: 16–18 inches. Add 2\" for layering."],
        sizeChart: [
            { label: '16"', us: '16"', uk: '41 cm', eu: '41 cm', length: '16 in / 41 cm', isPopular: false },
            { label: '18"', us: '18"', uk: '46 cm', eu: '46 cm', length: '18 in / 46 cm', isPopular: true },
            { label: '20"', us: '20"', uk: '51 cm', eu: '51 cm', length: '20 in / 51 cm', isPopular: true },
            { label: '22"', us: '22"', uk: '56 cm', eu: '56 cm', length: '22 in / 56 cm', isPopular: true },
            { label: '24"', us: '24"', uk: '61 cm', eu: '61 cm', length: '24 in / 61 cm', isPopular: false },
            { label: '30"', us: '30"', uk: '76 cm', eu: '76 cm', length: '30 in / 76 cm', isPopular: false },
        ],
    },
];

const seed = async () => {
    await connectDB();
    for (const guide of DATA) {
        await SizeGuide.findOneAndUpdate(
            { category: guide.category },
            guide,
            { upsert: true, new: true }
        );
        console.log(`✓ Seeded: ${guide.displayName}`);
    }
    console.log('\nAll size guides seeded!');
    process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
