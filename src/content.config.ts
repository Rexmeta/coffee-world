import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// ─── 원산지 (Origins) ───────────────────────────────────────────────────────
const origins = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/origins' }),
  schema: z.object({
    name: z.string(),
    name_ko: z.string(),
    country: z.string(),
    country_ko: z.string(),
    continent: z.enum(['Africa', 'Americas', 'Asia-Pacific']),
    coordinates: z.tuple([z.number(), z.number()]),
    altitude: z.object({ min: z.number(), max: z.number() }),
    harvestMonths: z.array(z.number()),
    processingMethods: z.array(
      z.enum(['washed', 'natural', 'honey', 'anaerobic', 'wet-hulled'])
    ),
    mainVarietals: z.array(z.string()),
    flavorProfile: z.object({
      primaryNotes: z.array(z.string()),
      primaryNotes_ko: z.array(z.string()),
      acidity: z.number().min(1).max(10),
      body: z.number().min(1).max(10),
      sweetness: z.number().min(1).max(10),
    }),
    supplyChain: z.object({
      certifications: z.array(
        z.enum(['fair-trade', 'organic', 'rainforest-alliance', 'direct-trade', 'bird-friendly'])
      ),
      avgFarmGatePriceUSD: z.number().optional(),
      exporters: z.array(z.string()).optional(),
    }),
    heroImage: z.string(),
    description: z.string(),
    description_ko: z.string(),
    seoDescription: z.string().max(160).optional(),
  }),
});

// ─── 커피 리뷰 (Coffees) ────────────────────────────────────────────────────
const coffees = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/coffees' }),
  schema: z.object({
    name: z.string(),
    name_ko: z.string(),
    roaster: z.string(),
    origin: z.string(),
    roastLevel: z.enum(['light', 'light-medium', 'medium', 'medium-dark', 'dark']),
    process: z.enum(['washed', 'natural', 'honey', 'anaerobic', 'wet-hulled']),
    varietal: z.array(z.string()),
    harvestYear: z.number(),
    scores: z.object({
      fragrance: z.number().min(0).max(10),
      flavor: z.number().min(0).max(10),
      aftertaste: z.number().min(0).max(10),
      acidity: z.number().min(0).max(10),
      body: z.number().min(0).max(10),
      balance: z.number().min(0).max(10),
      sweetness: z.number().min(0).max(10),
      overall: z.number().min(0).max(10),
    }),
    compositeScore: z.number().min(0).max(100),
    tastingNotes: z.array(z.string()),
    tastingNotes_ko: z.array(z.string()),
    bestFor: z.array(
      z.enum(['espresso', 'pour-over', 'cold-brew', 'french-press', 'aeropress', 'moka-pot'])
    ),
    drinkingWindow: z.object({
      freshRoastDays: z.number(),
      peakDays: z.tuple([z.number(), z.number()]),
    }),
    recommendedFor: z.array(
      z.enum(['beginners', 'milk-drinks', 'black-coffee', 'espresso-lovers', 'fruit-forward', 'chocolate-lovers'])
    ),
    priceTier: z.enum(['everyday', 'premium', 'specialty', 'rare']),
    pricePerCupKRW: z.number().optional(),
    reviewDate: z.string(),
    heroImage: z.string(),
    purchaseLinks: z
      .array(z.object({ vendor: z.string(), url: z.string() }))
      .optional(),
  }),
});

// ─── 체인점 (Chains) ─────────────────────────────────────────────────────────
const chains = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/chains' }),
  schema: z.object({
    name: z.string(),
    wave: z.enum(['1st', '2nd', '3rd']),
    foundedYear: z.number(),
    headquarters: z.string(),
    globalLocations: z.number(),
    koreaLocations: z.number().optional(),
    sourcing: z.string(),
    sourcingTransparency: z.enum(['very-high', 'high', 'medium', 'low']),
    certifications: z.array(z.string()).optional(),
    signatureDrink: z.string(),
    signatureDrink_ko: z.string(),
    priceRange: z.enum(['$', '$$', '$$$', '$$$$']),
    description: z.string(),
    description_ko: z.string(),
    website: z.string().optional(),
    heroImage: z.string(),
  }),
});

// ─── 카페 (Cafes) ────────────────────────────────────────────────────────────
const cafes = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/cafes' }),
  schema: z.object({
    name: z.string(),
    type: z.enum(['independent', 'chain-local', 'chain-global']),
    chainSlug: z.string().optional(),
    city: z.string(),
    city_ko: z.string(),
    country: z.string(),
    country_ko: z.string(),
    coordinates: z.tuple([z.number(), z.number()]),
    address: z.string(),
    website: z.string().optional(),
    instagram: z.string().optional(),
    specialties: z.array(z.string()),
    specialties_ko: z.array(z.string()),
    originSourcing: z.array(z.string()).optional(),
    priceRange: z.enum(['$', '$$', '$$$', '$$$$']),
    scores: z.object({
      coffeeQuality: z.number().min(1).max(10),
      sourcing: z.number().min(1).max(10),
      atmosphere: z.number().min(1).max(10),
      valueForMoney: z.number().min(1).max(10),
    }),
    heroImage: z.string(),
    description: z.string(),
    description_ko: z.string(),
    openingHours: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

// ─── 백과사전 (Encyclopedia) ─────────────────────────────────────────────────
const encyclopedia = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/encyclopedia' }),
  schema: z.object({
    title: z.string(),
    title_ko: z.string(),
    category: z.enum(['processing', 'varietal', 'roast', 'brewing', 'certification', 'general']),
    summary: z.string(),
    summary_ko: z.string(),
    heroImage: z.string().optional(),
    relatedOrigins: z.array(z.string()).optional(),
  }),
});

export const collections = { origins, coffees, chains, cafes, encyclopedia };
