export const IMAGES = {
  hero: '/src/assets/images/hero_north_point_1797822467672.jpg',
  gymFloor: '/src/assets/images/gym_strength_floor_1797822468232.jpg',
  espressoBar: '/src/assets/images/cafe_espresso_bar_1797822468469.jpg',
  recoveryStudio: '/src/assets/images/recovery_studio_1797822470118.jpg',
  foodSpread: '/src/assets/images/cafe_food_spread_1797822470620.jpg',
} as const;

export type MenuCategory = 'All' | 'Coffee' | 'Protein Shakes';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  price: number;
  description: string;
  meta: string;
  featured?: boolean;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'house-coffee',
    name: 'House Brewed Coffee',
    category: 'Coffee',
    price: 85,
    description: 'Freshly brewed hot coffee from our seasonal medium roast with smooth caramel and cocoa notes.',
    meta: 'Hot · 12 oz · House roast',
    featured: true,
  },
  {
    id: 'cold-brew',
    name: 'Signature Cold Brew',
    category: 'Coffee',
    price: 95,
    description: 'Slow-steeped for 16 hours for a naturally sweet, low-acid finish served chilled over clear ice.',
    meta: 'Iced · 16 oz · Smooth & bold',
    featured: true,
  },
  {
    id: 'classic-iced-coffee',
    name: 'Classic Iced Coffee',
    category: 'Coffee',
    price: 90,
    description: 'Chilled house-brewed coffee poured over your choice of whole or oat milk with optional cane syrup.',
    meta: 'Iced · 16 oz · Refreshing',
  },
  {
    id: 'vanilla-cream-coffee',
    name: 'Vanilla Cream Coffee',
    category: 'Coffee',
    price: 100,
    description: 'House coffee topped with silky house-made vanilla sweet cream, available hot or iced.',
    meta: 'Hot or iced · 12 oz · Lightly sweet',
  },
  {
    id: 'chocolate-protein-shake',
    name: 'Double Chocolate Protein Shake',
    category: 'Protein Shakes',
    price: 120,
    description: 'Dark cocoa, frozen banana, chilled almond milk, and 34 g grass-fed whey isolate blended thick.',
    meta: '34 g protein · 16 oz · Post-workout classic',
    featured: true,
  },
  {
    id: 'vanilla-protein-shake',
    name: 'Vanilla Bean Protein Shake',
    category: 'Protein Shakes',
    price: 100,
    description: 'Vanilla bean, chilled oat milk, rolled oats, cinnamon, and 30 g whey or plant protein.',
    meta: '30 g protein · 16 oz · Smooth & clean',
  },
  {
    id: 'berry-protein-shake',
    name: 'Berry Recovery Protein Shake',
    category: 'Protein Shakes',
    price: 135,
    description: 'Strawberries, blueberries, Greek yogurt, and 32 g vanilla protein isolate blended cold.',
    meta: '32 g protein · 16 oz · Real fruit',
    featured: true,
  },
  {
    id: 'peanut-banana-protein-shake',
    name: 'Peanut Butter Banana Shake',
    category: 'Protein Shakes',
    price: 150,
    description: 'Roasted peanut butter, ripe banana, sea salt, oat milk, and 36 g chocolate protein.',
    meta: '36 g protein · 16 oz · High energy',
  },
];

export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface GymClass {
  id: string;
  day: DayKey;
  time: string;
  duration: string;
  title: string;
  discipline: string;
  coach: string;
  room: string;
  intensity: string;
  spotsLeft: number;
}

export const DAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export const CLASS_SCHEDULE: GymClass[] = [
  // Monday
  { id: 'mon-1', day: 'Mon', time: '9:00 AM – 10:25 AM', duration: '55 min', title: 'Foundations Strength', discipline: 'Barbell & Lower Body', coach: 'Joel Sericon', room: 'Main Floor', intensity: 'Moderate–High', spotsLeft: 4 },
  { id: 'mon-2', day: 'Mon', time: '10:40 AM – 12:00 PM', duration: '45 min', title: 'Morning Mobility', discipline: 'Joint Health & Spine', coach: 'Angelimae Byunz', room: 'North Point Studio', intensity: 'Low', spotsLeft: 7 },
  { id: 'mon-3', day: 'Mon', time: '2:20 PM – 4:20 PM', duration: '45 min', title: 'Engine Conditioning', discipline: 'Erg & Kettlebell', coach: 'Harold Maluya', room: 'Main Floor', intensity: 'High', spotsLeft: 2 },
  { id: 'mon-4', day: 'Mon', time: '4:30 PM – 6:20 PM', duration: '60 min', title: 'Olympic Lifting Club', discipline: 'Snatch & Clean Tech', coach: 'Janry Rosales', room: 'Main Floor', intensity: 'Technical', spotsLeft: 3 },
  { id: 'mon-5', day: 'Mon', time: '6:30 PM – 8:30 PM', duration: '50 min', title: 'Evening Athletic Yoga', discipline: 'Stretch & Breathwork', coach: 'Mich Pega', room: 'North Point Studio', intensity: 'Restorative', spotsLeft: 6 },
  // Tuesday
  { id: 'tue-1', day: 'Tue', time: '9:00 AM – 10:25 AM', duration: '50 min', title: 'Upper Body Hypertrophy', discipline: 'Press & Pull Volume', coach: 'Ryu Sam', room: 'Main Floor', intensity: 'Moderate–High', spotsLeft: 5 },
  { id: 'tue-2', day: 'Tue', time: '10:40 AM – 12:00 PM', duration: '45 min', title: 'Express Metcon', discipline: 'Mixed Intervals', coach: 'Harold Maluya', room: 'North Point Studio', intensity: 'High', spotsLeft: 3 },
  { id: 'tue-3', day: 'Tue', time: '2:20 PM – 4:20 PM', duration: '45 min', title: 'Core & Carry Lab', discipline: 'Loaded Stability', coach: 'Mariz Rosales', room: 'Main Floor', intensity: 'Moderate', spotsLeft: 8 },
  { id: 'tue-4', day: 'Tue', time: '4:30 PM – 6:20 PM', duration: '55 min', title: 'Deadlift & Posterior Chain', discipline: 'Strength Progression', coach: 'Joel Sericon', room: 'Main Floor', intensity: 'High', spotsLeft: 2 },
  { id: 'tue-5', day: 'Tue', time: '6:30 PM – 8:30 PM', duration: '45 min', title: 'Hip & Ankle Mobility', discipline: 'Active Range Work', coach: 'Angelimae Byunz', room: 'North Point Studio', intensity: 'Low', spotsLeft: 9 },
  // Wednesday
  { id: 'wed-1', day: 'Wed', time: '9:00 AM – 10:25 AM', duration: '50 min', title: 'Aerobic Base Builders', discipline: 'Zone 2 Row & Bike', coach: 'Janry Rosales', room: 'Main Floor', intensity: 'Steady', spotsLeft: 6 },
  { id: 'wed-2', day: 'Wed', time: '10:40 AM – 12:00 PM', duration: '45 min', title: 'Vinyasa Reset', discipline: 'Flow & Recovery', coach: 'Mich Pega', room: 'North Point Studio', intensity: 'Low–Moderate', spotsLeft: 5 },
  { id: 'wed-3', day: 'Wed', time: '2:20 PM – 4:20 PM', duration: '55 min', title: 'Full-Body Athletic Strength', discipline: 'Compound Circuits', coach: 'Ryu Sam', room: 'Main Floor', intensity: 'Moderate–High', spotsLeft: 3 },
  { id: 'wed-4', day: 'Wed', time: '4:30 PM – 6:20 PM', duration: '55 min', title: 'Kettlebell Ballistics', discipline: 'Swings & Turkish Get-Up', coach: 'Joel Sericon', room: 'Main Floor', intensity: 'High', spotsLeft: 4 },
  { id: 'wed-5', day: 'Wed', time: '6:30 PM – 8:30 PM', duration: '50 min', title: 'Run Mechanics & Core', discipline: 'Striders & Durability', coach: 'Mariz Rosales', room: 'North Point Studio', intensity: 'Moderate', spotsLeft: 6 },
  // Thursday
  { id: 'thu-1', day: 'Thu', time: '9:00 AM – 10:25 AM', duration: '55 min', title: 'Squat & Power Strength', discipline: 'Lower Body Block', coach: 'Harold Maluya', room: 'Main Floor', intensity: 'High', spotsLeft: 3 },
  { id: 'thu-2', day: 'Thu', time: '10:40 AM – 12:00 PM', duration: '45 min', title: 'Sled & Carry Conditioning', discipline: 'Anaerobic Power', coach: 'Janry Rosales', room: 'North Point Studio', intensity: 'High', spotsLeft: 4 },
  { id: 'thu-3', day: 'Thu', time: '2:20 PM – 4:20 PM', duration: '45 min', title: 'Pilates Strength', discipline: 'Trunk & Glute Control', coach: 'Mariz Rosales', room: 'Main Floor', intensity: 'Moderate', spotsLeft: 5 },
  { id: 'thu-4', day: 'Thu', time: '4:30 PM – 6:20 PM', duration: '55 min', title: 'Upper Push / Pull Mix', discipline: 'Hypertrophy Block', coach: 'Ryu Sam', room: 'Main Floor', intensity: 'Moderate–High', spotsLeft: 2 },
  { id: 'thu-5', day: 'Thu', time: '6:30 PM – 8:30 PM', duration: '45 min', title: 'Evening Stretch & Reset', discipline: 'Joint Mobility', coach: 'Angelimae Byunz', room: 'North Point Studio', intensity: 'Restorative', spotsLeft: 7 },
  // Friday
  { id: 'fri-1', day: 'Fri', time: '9:00 AM – 10:25 AM', duration: '50 min', title: 'Morning Team Conditioning', discipline: 'Partner Erg & Sled', coach: 'Joel Sericon', room: 'Main Floor', intensity: 'High', spotsLeft: 4 },
  { id: 'fri-2', day: 'Fri', time: '10:40 AM – 12:00 PM', duration: '45 min', title: 'Shoulder & Desk Relief', discipline: 'Thoracic Mobility', coach: 'Mich Pega', room: 'North Point Studio', intensity: 'Low', spotsLeft: 8 },
  { id: 'fri-3', day: 'Fri', time: '2:20 PM – 4:20 PM', duration: '55 min', title: 'Total Strength Standard', discipline: 'Squat, Hinge, Press', coach: 'Harold Maluya', room: 'Main Floor', intensity: 'Moderate–High', spotsLeft: 5 },
  { id: 'fri-4', day: 'Fri', time: '4:30 PM – 6:20 PM', duration: '60 min', title: 'Friday Barbell Social', discipline: 'Open Coached Session', coach: 'Janry Rosales', room: 'Main Floor', intensity: 'All Levels', spotsLeft: 7 },
  { id: 'fri-5', day: 'Fri', time: '6:30 PM – 8:30 PM', duration: '50 min', title: 'Slow Flow & Recovery', discipline: 'End-of-Week Decompression', coach: 'Mariz Rosales', room: 'North Point Studio', intensity: 'Restorative', spotsLeft: 9 },
];

export interface MembershipTier {
  id: string;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  summary: string;
  perks: string[];
  highlighted?: boolean;
  image?: string;
}

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 'open-gym',
    name: 'Open Floor',
    monthlyPrice: 1000,
    annualPrice: 850,
    summary: 'Full access to the strength floor, turf lane, locker suites, and everyday cafe perks.',
    image: '/assets/aistudio/671895574_122172081062709590_7775166411759830171_n_c53c9ede.jpg',
    perks: [
      'Unlimited access to main strength floor and platforms',
      'Locker rooms with rain showers and towel service',
      '10% off all coffee and protein shake orders',
      '2 complimentary guest passes every quarter',
    ],
  },
  {
    id: 'all-access',
    name: 'All-Access Club',
    monthlyPrice: 1800,
    annualPrice: 1530,
    summary: 'Everything in Open Floor plus unlimited small-group training and recovery classes.',
    image: '/assets/aistudio/671636742_122172081104709590_7778961526369026592_n_4accce18.jpg',
    perks: [
      'Unlimited strength, conditioning, and mobility classes',
      'Priority booking up to 14 days in advance',
      '1 free House Brewed Coffee per month (₱85 value)',
      '15% off all cafe drinks and bags of coffee beans',
      'Quarterly 30-minute movement screen with a coach',
    ],
    highlighted: true,
  },
  {
    id: 'coaching',
    name: 'Club + Coaching',
    monthlyPrice: 3500,
    annualPrice: 2975,
    summary: 'For members pursuing dedicated programming, technique review, and nutrition support.',
    image: '/assets/aistudio/671601327_122172081200709590_5070461324618352253_n_ce52d356.jpg',
    perks: [
      'All-Access Club membership and class booking included',
      '2 private 60-minute coaching sessions every month',
      'Individualized training block updated every 4 weeks',
      'Daily complimentary house brewed coffee or cold brew before training',
      '20% off protein shakes and retail coffee roasts',
    ],
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Before North Point opened, I drove twenty minutes between my gym and a decent coffee shop. Now I deadlift at 8:00 AM, take a quick shower, and grab a fresh cold brew before starting work at 9:30 AM.',
    name: 'Rachel Alvarez',
    role: 'Architect & All-Access Member',
    tenure: 'Member since 2024',
  },
  {
    quote:
      'The coaches care about form over noise. No flashing lights or gimmicks—just calibrated racks, thoughtful programming, and a cafe serving great coffee and clean protein shakes.',
    name: 'David Takahashi',
    role: 'Physical Therapist & Club + Coaching Member',
    tenure: 'Member since 2023',
  },
];

export const HOURS = [
  { label: 'Gym Schedule', days: 'Monday to Friday', time: '8:00 AM – 9:00 PM' },
  { label: 'Cafe · Coffee & Protein Shakes', days: 'Monday – Friday', time: '8:00 AM – 9:00 PM' },
];
