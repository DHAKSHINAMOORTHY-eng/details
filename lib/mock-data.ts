import type { Customer } from "./types";

// ---------------------------------------------------------------------------
// Name pools. The dataset is generated as ~65% Indian names/phone numbers and
// ~35% names/phone numbers from a mix of other countries (US, UK, Germany,
// Brazil, Japan, Nigeria, etc.), matching the brief's requested 60-70% /
// 30-40% split.
// ---------------------------------------------------------------------------

const INDIAN_FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Arjun", "Sai", "Reyansh", "Krishna", "Ishaan",
  "Rohan", "Kabir", "Aryan", "Dhruv", "Karan", "Nikhil", "Rahul", "Siddharth",
  "Varun", "Vikram", "Amit", "Manish", "Ananya", "Diya", "Ishita", "Kavya",
  "Meera", "Neha", "Priya", "Riya", "Saanvi", "Shreya", "Sneha", "Tanvi",
  "Pooja", "Anjali", "Divya", "Kritika", "Nisha", "Radhika", "Shweta", "Swati",
];

const INDIAN_LAST_NAMES = [
  "Sharma", "Verma", "Gupta", "Patel", "Reddy", "Nair", "Iyer", "Menon",
  "Rao", "Kulkarni", "Joshi", "Mehta", "Shah", "Agarwal", "Bansal", "Chopra",
  "Kapoor", "Malhotra", "Singh", "Kumar", "Desai", "Pillai", "Bhatt", "Trivedi",
  "Chatterjee", "Banerjee", "Mukherjee", "Ghosh", "Das", "Pandey",
];

const FOREIGN_FIRST_NAMES = [
  "Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah",
  "Ian", "Julia", "Kevin", "Laura", "Marcus", "Nina", "Oscar", "Quinn",
  "Rachel", "Sam", "Tara", "Umar", "Vera", "Will", "Ximena", "Yusuf", "Zoe",
  "Liam", "Olivia", "Noah", "Emma", "Lucas",
];

const FOREIGN_LAST_NAMES = [
  "Green", "Ross", "Davis", "Baves", "Henderson", "Ngo", "Kim", "Silva",
  "Nguyen", "Brooks", "Ferreira", "Alvarez", "Chen", "Okafor", "Bianchi",
  "Sato", "Larsson", "Moreau", "Haddad", "Mueller", "Novak", "Dubois",
];

const COMPANIES = [
  "Acme Corp", "Globex", "Stark Industries", "Innovate Solutions Inc.",
  "Wayne Enterprises", "Hooli", "Umbrella Corp", "Initech", "Soylent Corp",
  "Aperture Science",
];

const OWNERS = ["Sarah Chen", "Marcus Lee", "Priya Anand", "Diego Ruiz", "Emma Clarke"];

const NOTE_SNIPPETS = [
  "Met at industry conference. Discussed upcoming budget cycle.",
  "Sent renewal proposal, awaiting sign-off from procurement.",
  "Quarterly check-in call completed, no blockers reported.",
  "Requested product demo for the analytics module.",
  "Escalated support ticket resolved, customer satisfied.",
  "Introduced to new account owner, warm handoff.",
  "Trial extended by two weeks at customer's request.",
  "",
];

// Fraction of the dataset that gets Indian names + Indian phone numbers,
// randomized (via the seeded PRNG) between 0.60 and 0.70 so the realized
// split lands in the requested 60-70% / 30-40% band.
const INDIAN_SHARE_MIN = 0.6;
const INDIAN_SHARE_MAX = 0.7;

// Simple seeded PRNG (mulberry32) so the dataset is stable across renders/builds.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);
const indianThreshold = INDIAN_SHARE_MIN + rand() * (INDIAN_SHARE_MAX - INDIAN_SHARE_MIN);

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)] as T;
}

function randomDateWithin(daysAgoMax: number, daysAgoMin = 0): string {
  const days = daysAgoMin + rand() * (daysAgoMax - daysAgoMin);
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(days));
  return d.toISOString();
}

function makeEmail(name: string, company: string, idx: number): string {
  const local = name.toLowerCase().replace(/\s+/g, ".");
  const domain =
    company === "Acme Corp"
      ? "acme.com"
      : company.toLowerCase().replace(/[^a-z]+/g, "") + ".com";
  return idx % 5 === 0 ? `${local}@gmail.com` : `${local}@${domain}`;
}

/** Indian mobile numbers: +91 followed by a 10-digit number starting 6-9. */
function makeIndianPhone(): string {
  const firstDigit = 6 + Math.floor(rand() * 4); // 6, 7, 8, or 9
  let rest = "";
  for (let i = 0; i < 9; i++) rest += Math.floor(rand() * 10);
  const number = `${firstDigit}${rest}`;
  return `+91 ${number.slice(0, 5)} ${number.slice(5)}`;
}

interface ForeignPhoneFormat {
  make: () => string;
}

const FOREIGN_PHONE_FORMATS: ForeignPhoneFormat[] = [
  // United States / Canada
  {
    make: () => {
      const area = 200 + Math.floor(rand() * 700);
      const mid = 100 + Math.floor(rand() * 900);
      const last = 1000 + Math.floor(rand() * 9000);
      return `+1 (${area}) ${mid}-${last}`;
    },
  },
  // United Kingdom
  {
    make: () => {
      const mid = 1000 + Math.floor(rand() * 9000);
      const last = 100000 + Math.floor(rand() * 900000);
      return `+44 ${mid} ${last}`;
    },
  },
  // Germany
  {
    make: () => {
      const area = 100 + Math.floor(rand() * 900);
      const last = 1000000 + Math.floor(rand() * 9000000);
      return `+49 ${area} ${last}`;
    },
  },
  // Australia
  {
    make: () => {
      const last = 10000000 + Math.floor(rand() * 90000000);
      return `+61 4${String(last).slice(0, 8)}`;
    },
  },
  // Brazil
  {
    make: () => {
      const area = 11 + Math.floor(rand() * 79);
      const last = 900000000 + Math.floor(rand() * 99999999);
      return `+55 ${area} ${String(last).slice(0, 5)}-${String(last).slice(5, 9)}`;
    },
  },
  // Japan
  {
    make: () => {
      const mid = 10 + Math.floor(rand() * 89);
      const last = 1000 + Math.floor(rand() * 8999);
      return `+81 90-${mid}${String(last).padStart(4, "0")}`.slice(0, 15);
    },
  },
  // Nigeria
  {
    make: () => {
      const mid = 700 + Math.floor(rand() * 100);
      const last = 1000000 + Math.floor(rand() * 8999999);
      return `+234 ${mid} ${String(last).slice(0, 7)}`;
    },
  },
];

function makeForeignPhone(): string {
  return pick(FOREIGN_PHONE_FORMATS).make();
}

function generateCustomers(count: number): Customer[] {
  const customers: Customer[] = [];
  for (let i = 0; i < count; i++) {
    const isIndian = rand() < indianThreshold;

    const first = isIndian ? pick(INDIAN_FIRST_NAMES) : pick(FOREIGN_FIRST_NAMES);
    const last = isIndian ? pick(INDIAN_LAST_NAMES) : pick(FOREIGN_LAST_NAMES);
    const name = `${first} ${last}`;
    const phone = isIndian ? makeIndianPhone() : makeForeignPhone();

    const company = pick(COMPANIES);
    const status: Customer["status"] = rand() > 0.35 ? "active" : "inactive";
    const createdAt = randomDateWithin(900, 200);
    const lastContactDate = randomDateWithin(180, 0);

    customers.push({
      id: `cust_${(i + 1).toString().padStart(4, "0")}`,
      name,
      email: makeEmail(name, company, i),
      phone,
      company,
      status,
      lastContactDate,
      createdAt,
      dealValue: Math.round((5000 + rand() * 95000) / 100) * 100,
      accountOwner: pick(OWNERS),
      notes: pick(NOTE_SNIPPETS),
    });
  }
  return customers;
}

export const INITIAL_CUSTOMERS: Customer[] = generateCustomers(150);

export const ALL_COMPANIES = COMPANIES;
