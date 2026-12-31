import type { Locale } from './i18n';

export interface ProjectTranslation {
  title: string;
  note: string;
  client: string;
  description: string;
  impactMetric: string;
  deliverables: string;
  imageAlt: string;
}

export interface LocalizableProject {
  id: string;
  title: string;
  note?: string;
  client?: string;
  description?: string;
  impactMetric?: string;
  deliverables?: string;
  imageAlt?: string;
}

export const PROJECT_TRANSLATIONS_EN: Record<string, ProjectTranslation> = {
  'the-k-giac-mo-vn': {
    title: 'The K — Vietnam Dream',
    note: 'The K — Vietnam Dream',
    client: 'The K — Vietnam Dream',
    imageAlt: 'Brand identity system for The K — Vietnam Dream',
    description:
      'Complete brand identity for The K — Vietnam Dream featuring a metaphorical K monogram blending keyhole and key forms, paired with a bold vivid orange (#F55D00) and deep violet (#200A52) palette applied consistently across paper bags, stationery, and stage collateral.',
    impactMetric: 'Cohesive brand rollout across logo, app icon, and event collateral',
    deliverables: 'Primary & secondary logos, Color system, Paper bags & Stationery suite',
  },
  'key-visual-tet': {
    title: 'Lunar New Year Key Visual',
    note: 'Lunar New Year Key Visual',
    client: 'Lunar New Year Campaign',
    imageAlt: 'Lunar New Year Key Visual — Tet with Banh Chung',
    description:
      'Festive Lunar New Year campaign key visual "Tet with Banh Chung" blending traditional heritage collage—communal roof architecture and spring peach blossoms—with vibrant red-and-gold 3D extruded typography.',
    impactMetric: 'Hero campaign key visual for Lunar New Year communications',
    deliverables: 'Master Key Visual, Poster, Digital & Social Banners',
  },
  'thiep-go-3d': {
    title: '3D Wooden Greeting Card',
    note: '3D Wooden Greeting Card',
    client: 'Amazon E-Commerce Listing',
    imageAlt: 'Amazon E-Commerce product listing visuals for 3D Wooden Greeting Card',
    description:
      'Complete Amazon listing visual suite for the "With Sympathy" 3D laser-engraved wooden card, combining warm lifestyle scenes, material infographics highlighting natural wood and PU leather spine, and gift-ready dimension callouts.',
    impactMetric: 'Conversion-focused Amazon listing image suite built to lift click-through and sales',
    deliverables: 'Main hero image, Feature infographics, Dimension charts & Lifestyle visuals',
  },
  'key-visual-giang-sinh-2027': {
    title: 'Christmas 2027 Key Visual',
    note: 'Christmas 2027 Key Visual',
    client: 'Christmas 2027 Campaign',
    imageAlt: 'Christmas 2027 Key Visual — Holiday Mega Deals',
    description:
      'Festive Christmas 2027 campaign key visual "Holiday Mega Deals" pairing playful custom 3D character art with classic holiday red, crisp white, and warm gold accents plus high-impact display lettering.',
    impactMetric: 'Hero key visual anchoring the seasonal holiday promotion',
    deliverables: 'Master Key Visual, Poster, Digital & Social Banners',
  },
  'chai-sach-bon-cau-superclean': {
    title: 'SuperClean Toilet Bowl Cleaner',
    note: 'SuperClean Toilet Bowl Cleaner',
    client: 'SuperClean',
    imageAlt: 'Shopee E-Commerce product visual set for SuperClean Toilet Bowl Cleaner',
    description:
      'Shopee storefront image suite for SuperClean Lavender Toilet Bowl Cleaner, visualizing fast stain removal, antibacterial protection, and deodorizing power through crisp Before/After comparisons and ingredient callouts.',
    impactMetric: 'Consistent Shopee product gallery tailored for online retail conversion',
    deliverables: 'Main SKU image, Benefit infographics, Before/After & Key Visuals',
  },
  'green-farm': {
    title: 'green farm',
    note: 'green farm',
    client: 'green farm',
    imageAlt: 'Brand identity system for green farm organic produce',
    description:
      'Organic produce brand identity for green farm anchored by a leaf-inspired lowercase "g" mark and an energetic green, orange, and sunlit yellow palette rolled out across packaging, shipping cartons, tote bags, business cards, and retail displays.',
    impactMetric: 'Unified organic brand identity spanning packaging to point-of-sale',
    deliverables: 'Logo, Brand patterns, Produce packaging, Business cards & Retail POSM',
  },
  'binh-sua-grosmini': {
    title: 'GROSMINI Baby Bottle',
    note: 'GROSMINI Baby Bottle',
    client: 'GROSMINI',
    imageAlt: 'Shopee E-Commerce visual set for GROSMINI PPSU Baby Bottle',
    description:
      'Shopee listing and mega-sale banner suite for GROSMINI PPSU baby bottles, pairing soft, trustworthy mother-and-baby aesthetics with high-contrast promo badges and gift callouts engineered for stronger CTR.',
    impactMetric: 'Cohesive Shopee product listings and seasonal sale frames',
    deliverables: 'SKU listing images, Mega Sale banners, Gift frames & Vouchers',
  },
  'nuoc-rua-chen-superclean': {
    title: 'SuperClean Dishwashing Liquid',
    note: 'SuperClean Dishwashing Liquid',
    client: 'SuperClean',
    imageAlt: 'Shopee E-Commerce visuals for SuperClean Dishwashing Liquid',
    description:
      'Shopee storefront image suite for SuperClean organic Lemon & Rice dishwashing liquid, showcasing grease-cutting power and water-saving rinse performance in bright, spotless kitchen scenes.',
    impactMetric: 'On-brand Shopee product gallery for the home-care line',
    deliverables: 'Main SKU image, Feature infographics, Kitchen lifestyle & Comparison slides',
  },
  'key-visual-tet-2027': {
    title: 'Tet 2027 Key Visual',
    note: 'Tet 2027 Key Visual',
    client: 'Tet 2027 Campaign',
    imageAlt: 'Tet 2027 Key Visual — Prosperous Spring Reunion',
    description:
      'Tet 2027 campaign key visual "Reunion Tet — Prosperous Spring" fusing traditional Vietnamese attire with futuristic cyan-chrome lighting and luminous metallic display typography.',
    impactMetric: 'Flagship key visual for the 2027 Lunar New Year campaign',
    deliverables: 'Master Key Visual, Poster, Digital & Social Banners',
  },
  'moc-an-homestay-1': {
    title: 'Moc An Homestay — Cozy Retreat',
    note: 'Moc An Homestay',
    client: 'Moc An Homestay',
    imageAlt: 'Moc An Homestay — A Little Home in the Big City',
    description:
      'Social media campaign visual for Moc An Homestay themed "A Little Home in the Big City," combining a soft blush-pink palette, plush 3D lettering, and inviting editorial framing tailored for young couples.',
    impactMetric: 'Signature social media creative for Moc An Homestay',
    deliverables: 'Social Post, Ad Banners & Digital Campaign Assets',
  },
  bothive: {
    title: 'BotHive',
    note: 'BotHive',
    client: 'BotHive',
    imageAlt: 'BotHive brand identity and 3D robot mascot system',
    description:
      'Tech brand identity for BotHive combining an approachable 3D robot mascot, clean geometric line wordmark, electric indigo-to-violet gradient (#3639CD – #B04BE3), custom patterns, and merchandise applications including T-shirts and caps.',
    impactMetric: 'Modern tech identity uniting 3D mascot storytelling and branded merch',
    deliverables: 'Logo, 3D Mascot, Typography, Brand Patterns & Merchandise Suite',
  },
  'moc-an-homestay-2': {
    title: 'Moc An Homestay — Private & Safe',
    note: 'Moc An Homestay',
    client: 'Moc An Homestay',
    imageAlt: 'Moc An Homestay — Spotless, Private & Safe Stay',
    description:
      'Social media visual for Moc An Homestay highlighting "Spotless, Private & Safe," styled in calming sage green with a romantic balcony fireworks view and dimensional 3D headline typography.',
    impactMetric: 'Consistent visual identity across Moc An Homestay social campaigns',
    deliverables: 'Social Post, Ad Banners & Digital Media Suite',
  },
  'ngay-phu-nu-viet-nam-20-10': {
    title: "Vietnamese Women's Day 20/10",
    note: "Vietnamese Women's Day 20/10",
    client: 'October 20 Campaign',
    imageAlt: "Celebrating Vietnamese Women's Day October 20",
    description:
      "Tribute visual celebrating Vietnamese Women's Day (October 20), honoring highland women through flowing brocade textile motifs, soft pink Bauhinia blossoms, and luminous editorial lighting.",
    impactMetric: "Editorial greeting artwork celebrating Vietnamese Women's Day",
    deliverables: 'Social Post, Greeting Poster & Campaign Visuals',
  },
  'khu-nghi-duong-ixora-1': {
    title: 'IXORA Resort — Weekday Escape',
    note: 'IXORA Resort',
    client: 'IXORA by Fusion Ho Tram',
    imageAlt: 'IXORA Resort — Weekday Escape 25% Off',
    description:
      'Social media promotion for IXORA by Fusion Ho Tram featuring the "Weekday Escape 25% Off" offer, pairing aerial beachfront villa photography with azure-and-sand 3D typography and an amenity highlight strip.',
    impactMetric: 'Hero promotional visual for weekday resort bookings at IXORA Ho Tram',
    deliverables: 'Social Post, Promotional Banner & Digital Ad Assets',
  },
  'khu-nghi-duong-ixora-2': {
    title: 'IXORA Resort — Coastal Retreat',
    note: 'IXORA Resort',
    client: 'IXORA by Fusion Ho Tram',
    imageAlt: 'IXORA Resort — Retreat a Coastal Getaway',
    description:
      'Editorial social visual for IXORA by Fusion Ho Tram themed "Retreat a Coastal," crafted with botanical leaf-covered script lettering, a curled page composition over coastal sand, and refined F&B/Spa offer hierarchy.',
    impactMetric: 'Resort package creative promoting stays alongside F&B and Spa perks',
    deliverables: 'Social Post, Offer Poster & Digital Ad Set',
  },
  'merry-christmas-2027': {
    title: 'Merry Christmas 2027',
    note: 'Merry Christmas 2027',
    client: 'Christmas 2027 Campaign',
    imageAlt: 'Merry Christmas 2027 Key Visual in tactile 3D puffer and zipper style',
    description:
      'Playful Merry Christmas 2027 key visual crafted in tactile 3D puffer-fabric and metallic zipper textures, uniting Santa Claus and a bold 2027 mascot character with joyful festive color energy.',
    impactMetric: 'Signature 3D character and holiday key visual suite for Christmas 2027',
    deliverables: 'Master Key Visual, 3D Characters, Festive Typography & Social Assets',
  },
  'poster-dien-vien-truong-hoang': {
    title: 'Actor Truong Hoang Profile Poster',
    note: 'Actor Truong Hoang Poster',
    client: 'Actor Truong Hoang',
    imageAlt: 'Cinematic profile poster for Actor Truong Hoang and VFC/VTV filmography',
    description:
      'Cinematic artist profile poster for Actor Truong Hoang styled in dramatic crimson-and-obsidian lighting, metallic embossed name typography, and a clean VFC/VTV filmography showcase.',
    impactMetric: 'Official talent profile poster for press outreach and production booking',
    deliverables: 'High-res Profile Poster, Social Media Edition & Booking Kit',
  },
  'key-visual-forlove-1': {
    title: 'FORLOVE Key Visual — Strawberry',
    note: 'FORLOVE Key Visual',
    client: 'Forlove',
    imageAlt: 'FORLOVE Key Visual — Fresh Fragrance Everywhere, Strawberry Scent',
    description:
      'Lunar New Year key visual for Forlove Strawberry reed diffuser with the tagline "Fresh Fragrance Everywhere," featuring a bold hero product perspective paired with traditional Ao Dai, festive drums, and spring crimson accents.',
    impactMetric: 'Flagship Tet campaign key visual for Forlove home fragrance',
    deliverables: 'Master Key Visual, Poster, Digital Banners & Retail POSM',
  },
  'key-visual-forlove-2': {
    title: 'FORLOVE Key Visual — Vietnamese Lotus',
    note: 'FORLOVE Key Visual',
    client: 'Forlove',
    imageAlt: 'FORLOVE Key Visual — Vietnamese Lotus Homeland Scent Limited Edition',
    description:
      'Limited-edition key visual for Forlove "Vietnamese Lotus — Homeland Scent," combining serene jade tones, embroidered Ao Dai, conical hat silhouette, and drifting pink lotus petals celebrating Vietnamese heritage.',
    impactMetric: 'Launch key visual for the Forlove Vietnamese Lotus limited edition',
    deliverables: 'Master Key Visual, Poster, Social Post & Display Visuals',
  },
  'key-visual-forlove-3': {
    title: 'FORLOVE Key Visual — Highland Coffee',
    note: 'FORLOVE Key Visual',
    client: 'Forlove',
    imageAlt: 'FORLOVE Key Visual — Central Highlands Coffee Limited Edition',
    description:
      'Limited-edition key visual for Forlove "Central Highlands Coffee Scent," evoking the majesty of the highlands with a traditional Rong house, brocade motifs, roasted coffee beans, and rich espresso warmth.',
    impactMetric: 'Launch key visual for the Forlove Vietnamese Coffee limited edition',
    deliverables: 'Master Key Visual, Poster, Digital & Social Banners',
  },
  'key-visual-harcup': {
    title: 'HARCUP Key Visual',
    note: 'HARCUP Key Visual',
    client: 'HARCUP',
    imageAlt: 'HARCUP Key Visual — 316 Stainless Steel Insulated Tumbler',
    description:
      'Energetic lifestyle key visual for the HARCUP 316 stainless steel insulated tumbler, built on a crisp cobalt-and-white palette, glossy 3D lettering, and dynamic wide-angle framing.',
    impactMetric: 'Launch key visual introducing the HARCUP 316 insulated tumbler line',
    deliverables: 'Master Key Visual, E-Com Banners, Social Post & Ad Assets',
  },
  'poster-thiet-bi-chong-bo-quen-tre-em': {
    title: 'Child Safety Bus Alert Poster',
    note: 'Child Safety Alert Poster',
    client: 'School Transit Safety Devices',
    imageAlt: 'Poster highlighting 2025 school bus anti-abandonment safety regulations',
    description:
      'Editorial front-page style social poster spotlighting the 2025 regulation mandating monitoring cameras and child-check alert sensors on school buses, pairing clear headline hierarchy with product visuals.',
    impactMetric: 'Awareness creative educating schools and parents on transit safety',
    deliverables: 'Square Social Post, Awareness Poster & Page Banner',
  },
  'poster-bothive-1': {
    title: 'BotHive Poster — AI Tier Roadmap',
    note: 'BotHive Poster',
    client: 'BotHive',
    imageAlt: 'BotHive Poster — 3x Workflow Speed with AI Tiers',
    description:
      'Vertical poster outlining BotHive AI subscription tiers from Newbie AI to Pro AI, designed with glowing violet tech accents, scannable comparison tiers, and conversion-focused visual cues.',
    impactMetric: 'Package overview creative driving AI plan inquiries for BotHive',
    deliverables: 'Vertical Social Poster, Plan Comparison Graphic & Digital Assets',
  },
  'poster-bothive-2': {
    title: 'BotHive Poster — All-in-One AI',
    note: 'BotHive Poster',
    client: 'BotHive',
    imageAlt: 'BotHive Poster — Juggling Multiple AI Tools vs. All-in-One Hub',
    description:
      'Witty comparison social creative contrasting the headache of managing scattered AI subscriptions against BotHive’s unified hub—built for instant comprehension and organic shares.',
    impactMetric: 'High-engagement social creative lifting audience interaction for BotHive',
    deliverables: 'Square Social Post, Comparison Graphic & Paid Ad Visual',
  },
  'poster-bothive-3': {
    title: 'BotHive Banner — Who Is It For?',
    note: 'BotHive Poster',
    client: 'BotHive',
    imageAlt: 'BotHive Banner — Who Is BotHive Built For?',
    description:
      'Widescreen audience overview banner placing BotHive’s 3D robot mascot at the center of neon violet-blue circuit frames with four balanced, easy-to-scan persona pillars.',
    impactMetric: 'Core positioning visual across BotHive digital touchpoints',
    deliverables: '16:9 Cover Banner, Social Visual & Pitch Slide',
  },
  'key-visual-bao-li-xi-2027': {
    title: 'Lunar New Year 2027 Red Envelopes KV',
    note: 'Red Envelopes 2027 KV',
    client: 'Tet 2027 Collection',
    imageAlt: '2027 Lunar New Year Red Envelopes Key Visual — Peaceful Tet',
    description:
      'Festive key visual for the 2027 Year of the Goat Red Envelope collection in vermilion red and metallic gold, uniting traditional Ao Dai, Dong Son bronze drum engravings, and celebratory calligraphy.',
    impactMetric: 'Hero campaign key visual for the 2027 Lunar New Year envelope line',
    deliverables: 'Master Key Visual, Tet Poster, Digital Banners & POSM',
  },
  'zero-binh-xit-lam-lanh-nhanh': {
    title: 'ZERO° — Instant Cooling Spray',
    note: 'ZERO° — Cooling Spray',
    client: 'ZERO°',
    imageAlt: 'Brand identity and spray-can packaging for ZERO° Instant Cooling Spray',
    description:
      'Brand identity and aerosol packaging system for ZERO° Instant Cooling Spray, inspired by a polar bear merged with swirling frost currents and applied consistently across logos and 360ml/260ml cans.',
    impactMetric: 'End-to-end visual continuity from symbol concept to shelf-ready aerosol cans',
    deliverables: 'Primary & secondary logos, Monochrome marks, Brand guidelines & Can packaging',
  },
  'kaching-capital': {
    title: 'KACHING CAPITAL',
    note: 'KACHING CAPITAL',
    client: 'KACHING CAPITAL',
    imageAlt: 'Brand identity system for KACHING CAPITAL',
    description:
      'Modern financial brand identity for KACHING CAPITAL centered on a razor-sharp geometric K emblem, assertive crimson-white-obsidian palette, and cohesive applications across signage, business cards, and foil-stamped collateral.',
    impactMetric: 'Authoritative financial brand suite crafted for sharp reproduction on any material',
    deliverables: 'Primary & secondary logos, Color system, Business cards, Signage & Mockups',
  },
  'lo-toa-huong-forlove': {
    title: 'Forlove Reed Diffuser',
    note: 'Forlove Reed Diffuser',
    client: 'Forlove',
    imageAlt: 'E-Commerce product suite for Forlove 6-scent 50-day Reed Diffuser',
    description:
      'E-commerce product image suite for Forlove Reed Diffusers across six signature scents (Ocean, Strawberry, Melon, Peach, Rose, Lavender), pairing lush botanical scenes with clear 50-day longevity callouts.',
    impactMetric: 'Unified 6-scent marketplace listing set engineered to lift clicks and orders',
    deliverables: 'Variant SKU visuals, E-Com Key Visuals & Storefront Banners',
  },
  'social-grosmimi-sale-22': {
    title: 'GROSMIMI 2.2 Mega Sale Banner',
    note: 'GROSMIMI 2.2 Sale Banner',
    client: 'GROSMIMI',
    imageAlt: 'GROSMIMI 2.2 New Arrivals Mega Sale up to 50% off banner',
    description:
      'Vertical 2.2 double-day sale poster for GROSMIMI baby bottles featuring a vibrant crimson shopping avenue, 3D shopping cart hero, and bold up-to-50%-off typography driving immediate conversions.',
    impactMetric: 'High-impact conversion creative for the 2.2 mega sale event',
    deliverables: 'Vertical Social Poster, Story Ads & Promotional Banners',
  },
  'social-mega-digital-3-buoc': {
    title: 'Mega Digital — 3 Steps to Brand Recall',
    note: 'Mega Digital — Brand Recall',
    client: 'Mega Digital',
    imageAlt: 'Mega Digital — 3 Steps to Make Customers Remember Your Brand',
    description:
      'Clean educational social post for Mega Digital in signature cobalt blue, blending minimalist layout grids with 3D mobile storefront, cart, and gift box graphics for quick marketing takeaways.',
    impactMetric: 'Educational brand-building post driving saves and engagement',
    deliverables: 'Square Social Post, Carousel Slides & Page Identity Visuals',
  },
  'social-grosmimi-shopee-sale': {
    title: 'GROSMIMI x Shopee — Big Sale',
    note: 'GROSMIMI x Shopee Sale',
    client: 'GROSMIMI x Shopee',
    imageAlt: 'GROSMIMI x Shopee — Shop Freely with up to 47% Off',
    description:
      'Airy vertical co-branded creative for GROSMIMI x Shopee showcasing baby bottles and nipples nestled in a woven basket among daisies and white roses, highlighting 47% discounts and 20K vouchers.',
    impactMetric: 'Mobile-first marketplace campaign creative optimized for tap-through',
    deliverables: 'Vertical Poster, Story Ads & Shopee Campaign Banners',
  },
  'social-grosmimi-binh-gau': {
    title: 'GROSMIMI PPSU Bottle — Bear Edition',
    note: 'GROSMIMI PPSU — Bear',
    client: 'GROSMIMI',
    imageAlt: 'Social post for GROSMIMI PPSU Baby Bottle Bear Edition',
    description:
      'Warm sunlight-toned square product visual for the GROSMIMI PPSU Bear Edition bottle styled on natural stone with acorns and golden blossoms to accentuate its amber PPSU finish.',
    impactMetric: 'Emotion-led product storytelling strengthening PPSU line appeal',
    deliverables: 'Square Social Post & Facebook/Instagram Ad Visuals',
  },
  'social-grosmimi-cherrish': {
    title: 'GROSMIMI PPSU Bottle — Cherrish',
    note: 'GROSMIMI PPSU — Cherrish',
    client: 'GROSMIMI',
    imageAlt: 'Social post for GROSMIMI PPSU Baby Bottle Cherrish Edition',
    description:
      'Playful social media visual presenting the GROSMIMI PPSU Cherrish edition against a clear blue sky with photo frames, search-bar UI accents, and charming 3D stickers.',
    impactMetric: 'Youthful product launch post resonating with modern parents',
    deliverables: 'Square Social Post & Social Media Ad Visuals',
  },
  'social-bothive-affiliate': {
    title: 'BotHive Poster — AI Affiliate Suite',
    note: 'BotHive — Affiliate AI',
    client: 'BotHive',
    imageAlt: 'BotHive Poster — Effortless Affiliate Marketing Powered by AI',
    description:
      'Vertical 3:4 poster presenting BotHive’s AI Affiliate solution, pairing a 6-pain-point checklist and mobile UI preview alongside the 3D robot mascot against a deep tech-violet backdrop.',
    impactMetric: 'Feature-led creative converting affiliate marketers directly from social feeds',
    deliverables: '3:4 Vertical Poster, Social Visual & Paid Ad Creative',
  },
  'social-grosmimi-sieu-hoi': {
    title: 'GROSMIMI — Official Brand Day 2.2',
    note: 'GROSMIMI — Brand Day 2.2',
    client: 'GROSMIMI',
    imageAlt: 'GROSMIMI Official Brand Day 2.2 widescreen campaign banner',
    description:
      'Widescreen 2.2 Official Brand Day campaign banner for GROSMIMI set in a joyful pink-lavender 3D festival scene showcasing the authentic bottle and accessory lineup.',
    impactMetric: 'Hero storefront and social header driving Brand Day traffic',
    deliverables: 'Page Cover Banner, Storefront Header & Campaign Ads',
  },
  'social-ba-cay-truc-cover': {
    title: 'Ba Cay Truc Network Facebook Cover',
    note: 'Ba Cay Truc Cover',
    client: 'Ba Cay Truc Network',
    imageAlt: 'Facebook Cover for Ba Cay Truc Network — Connect to Grow',
    description:
      'Official Facebook cover for Ba Cay Truc Network featuring luminous emerald digital particle waves, crisp white 3D wordmark, and the motto "Connect to Grow."',
    impactMetric: 'Unified official social presence for Ba Cay Truc Network',
    deliverables: 'Facebook Cover, Website Banner & Channel Identity Visual',
  },
  'social-mega-digital-hashtag': {
    title: 'Mega Digital — Hashtag Marketing',
    note: 'Mega Digital — Hashtags',
    client: 'Mega Digital',
    imageAlt: 'Mega Digital — Hashtag Marketing: Easy to Use, Easy to Get Wrong',
    description:
      'High-contrast split white-and-blue square post exploring "Hashtag Marketing: Easy to Use, Easy to Get Wrong," pairing expressive photography with thought-bubble cues for scroll-stopping engagement.',
    impactMetric: 'Educational feed visual built to increase dwell time and shares',
    deliverables: 'Square Social Post & Reusable Page Content Template',
  },
  'social-ba-cay-truc-mega-live': {
    title: 'Ba Cay Truc — Mega Live Event Poster',
    note: 'Ba Cay Truc Mega Live',
    client: 'Ba Cay Truc (3CT Live)',
    imageAlt: 'Mega Live 28.2.2025 Poster for Ba Cay Truc — Rock-Bottom Deals',
    description:
      'High-energy crimson event poster for Ba Cay Truc’s 28.2.2025 Mega Live, balancing a full KOL lineup, bold 3D "Rock-Bottom Deals — Gifts in Hand" display lettering, and partner brand logos.',
    impactMetric: 'Flagship event artwork driving live viewership across multiple partner brands',
    deliverables: '4:5 Event Poster, Social Teasers & Livestream Thumbnails',
  },
  'social-mega-digital-top-trend': {
    title: 'Mega Digital — Viral Facebook Content',
    note: 'Mega Digital — Viral FB',
    client: 'Mega Digital',
    imageAlt: 'Mega Digital — Top Facebook Trends: How to Make Content Go Viral',
    description:
      'Social media creative for Mega Digital on "Top Facebook Trends — How to Make Content Go Viral," combining oversized outline typography, angled phone mockups, and cohesive brand blues.',
    impactMetric: 'Trend-driven visual boosting organic engagement on Mega Digital channels',
    deliverables: 'Square Social Post & Knowledge Series Templates',
  },
  'social-bothive-10-cong-cu-ai': {
    title: 'BotHive Poster — 10 Leading AI Tools',
    note: 'BotHive — 10 AI Tools',
    client: 'BotHive',
    imageAlt: 'BotHive Poster — Access 10 Leading AI Tools from 340K',
    description:
      'Light-mode tech square visual communicating BotHive’s bundle of 10 top AI tools starting from 340K, energized by crisp glitch typography and a dynamic hub-and-spoke diagram.',
    impactMetric: 'Instant-clarity value proposition graphic for BotHive’s AI ecosystem',
    deliverables: 'Square Social Post & Conversion Ad Banner',
  },
  'social-bothive-kaching-ai': {
    title: 'BotHive x KACHING — AI & Automation',
    note: 'BotHive x KACHING AI',
    client: 'BotHive x KACHING CAPITAL',
    imageAlt: 'BotHive x KACHING CAPITAL — Growth Powered by AI & Automation',
    description:
      'Co-branded visual for BotHive x KACHING CAPITAL themed "Growth Powered by AI & Automation," anchored by two 3D robotic hands connecting over a glowing ultraviolet stage.',
    impactMetric: 'Event and enterprise digital-transformation announcement creative',
    deliverables: 'Square Social Post, Campaign Key Visual & Event Banner',
  },
  'key-visual-trends-2026': {
    title: 'Trends 2026 Key Visual',
    note: 'Trends 2026 Key Visual',
    client: 'Editorial Concept 2026',
    imageAlt: 'Trends 2026 Key Visual in futuristic silver-black Y2K chrome style',
    description:
      'Futuristic Y2K editorial key visual for Trends 2026 crafted in sleek silver and obsidian, spotlighting mirror-polished 3D chrome lettering, levitating subject composition, and crisp tech UI accents.',
    impactMetric: 'Trendsetting editorial key visual defining a contemporary aesthetic',
    deliverables: 'Master Key Visual, Editorial Poster & Digital Assets',
  },
  'key-visual-relaxation-chill': {
    title: 'Relaxation Chill Key Visual',
    note: 'Relaxation Chill KV',
    client: 'Lifestyle Campaign',
    imageAlt: 'Relaxation Chill Key Visual in energetic coral-red and white editorial style',
    description:
      'Vibrant lifestyle campaign key visual for Relaxation Chill combining coral red and crisp white, chunky 3D lettering, stylized runway perspective, and retro tech props for an effortless vibe.',
    impactMetric: 'Youthful lifestyle campaign artwork tailored for Gen Z audiences',
    deliverables: 'Master Key Visual, Campaign Poster & Social Visuals',
  },
  'key-visual-bao-li-xi-thinh-le-2027': {
    title: 'Thinh Le — 2027 Red Envelopes KV',
    note: 'Red Envelopes — Thinh Le',
    client: 'Thinh Le',
    imageAlt: 'Thinh Le 2027 Peaceful Tet Red Envelopes Key Visual',
    description:
      'Luxury Lunar New Year 2027 red envelope key visual for Thinh Le set on deep vermilion with subtle embossed cloud-and-wave motifs and a gold-trimmed white porcelain mascot sculpture.',
    impactMetric: 'Elevated presentation artwork for Thinh Le’s 2027 Tet red envelope series',
    deliverables: 'Product Key Visual, Red Envelope Design & Presentation Mockups',
  },
  'key-visual-forlove-huong-gao': {
    title: 'FORLOVE Key Visual — Countryside Rice',
    note: 'FORLOVE — Rice Scent',
    client: 'Forlove',
    imageAlt: 'FORLOVE Key Visual — Countryside Rice Scent Limited Edition',
    description:
      'Limited-edition key visual for Forlove Fresh Rice Reed Diffuser "Countryside Rice Scent," evoking rustic Vietnamese warmth with Ao Ba Ba, checkered scarf, conical hat, and golden rice fields under blue skies.',
    impactMetric: 'Part of Forlove’s limited-edition Homeland Scents campaign series',
    deliverables: 'Master Key Visual, Campaign Poster & Retail POSM',
  },
  'key-visual-rest-whale': {
    title: 'REST WHALE Key Visual',
    note: 'REST WHALE Key Visual',
    client: 'REST WHALE',
    imageAlt: 'REST WHALE Key Visual — Water H2.0 Tank Sports Bottle on clay tennis court',
    description:
      'Dynamic sports key visual for the REST WHALE Water H2.0 Tank bottle shot with an energetic fisheye lens on a clay tennis court, paired with fluffy cloud typography and a bold orange hero bottle.',
    impactMetric: 'High-energy summer launch key visual for the active hydration line',
    deliverables: 'Master Key Visual, Ad Banners & Omnichannel Campaign Visuals',
  },
  'key-visual-agia-daily-nha-sach': {
    title: 'AGIA Daily — Clean Home Mega Live KV',
    note: 'AGIA Daily Mega Live KV',
    client: 'MPS · AGIA Daily',
    imageAlt: 'AGIA Daily Mega Live Key Visual — Clean Home, Happy Meals',
    description:
      'Mega Live campaign key visual for MPS | AGIA Daily themed "Clean Home, Happy Meals," blending a dreamy pastel-pink classical arch floating above clouds with a crisp household product cluster.',
    impactMetric: 'Primary promotional artwork for the 7–11 PM agiadaily TikTok livestream',
    deliverables: 'Master Key Visual, Livestream Poster & Social Campaign Assets',
  },
  'key-visual-forlove-huong-hoa-hong': {
    title: 'FORLOVE Key Visual — Rose Scent',
    note: 'FORLOVE — Rose Scent',
    client: 'Forlove',
    imageAlt: 'FORLOVE Key Visual — 50-Day Rose Reed Diffuser in flower meadow',
    description:
      'Surreal oversized-scale key visual for Forlove Rose Reed Diffuser set across a sunlit white flower meadow and crisp blue sky, capturing freshness, sweetness, and 50-day lasting fragrance.',
    impactMetric: 'Hero brand-awareness visual anchoring the Forlove reed diffuser lineup',
    deliverables: 'Master Key Visual, Product Poster & Digital Asset Suite',
  },
  'key-visual-forlove-huong-sen-lang-que': {
    title: 'FORLOVE Key Visual — Village Lotus',
    note: 'FORLOVE — Village Lotus',
    client: 'Forlove',
    imageAlt: 'FORLOVE Key Visual — Village Lotus Spirit of Vietnam Limited Edition',
    description:
      'Vertical 9:16 limited-edition key visual for Forlove Vietnamese Lotus celebrating "Village Lotus — Spirit of Vietnam" with Ao Dai, conical hat, pink lotus blooms, Khue Van Cac pavilion, and Hanoi Flag Tower.',
    impactMetric: 'Heritage storytelling visual in Forlove’s limited Homeland Scents collection',
    deliverables: '9:16 Vertical Key Visual, Campaign Poster & Social Assets',
  },
  'key-visual-forlove-huong-dua-luoi': {
    title: 'FORLOVE Key Visual — Sweet Melon',
    note: 'FORLOVE — Sweet Melon',
    client: 'Forlove',
    imageAlt: 'FORLOVE Key Visual — Summer Kickoff Sale Sweet Melon Reed Diffuser',
    description:
      'Zesty "Summer Kickoff Sale" key visual introducing Forlove Sweet Melon Reed Diffuser in sunlit amber-gold hues, bold 3D typography, and glistening fruit bubbles under a rainbow sky.',
    impactMetric: 'Summer scent launch and seasonal promotion key visual for Forlove',
    deliverables: '9:16 Vertical Key Visual, Campaign Banners & Social Ads',
  },
  'key-visual-summer-y2k': {
    title: 'Summer Y2K Key Visual',
    note: 'Summer Y2K Key Visual',
    client: 'Summer Campaign',
    imageAlt: 'Summer Y2K Key Visual in icy pastel blue and pearlescent metallic chrome',
    description:
      'Playful Summer Y2K key visual blending icy pastel blue and pearlescent silver, wide-angle fisheye framing, inflatable chrome 3D lettering, and summer props like flamingo floats, compass, and shades.',
    impactMetric: 'Eye-catching Y2K summer fashion campaign key visual',
    deliverables: 'Master Key Visual, Editorial Poster & Digital Campaign Suite',
  },
  'sap-thom-treo-phong': {
    title: 'Forlove Scented Wax Sachet',
    note: 'Scented Wax Sachet',
    client: 'Forlove',
    imageAlt: 'E-Commerce visual suite for Forlove 165-Day Scented Wax Sachet',
    description:
      'E-commerce listing suite for Forlove dried-flower scented wax sachets highlighting 165-day scent longevity, stain- and oil-free safety on fabrics, handwritten gift cards, and versatile wardrobe, car, and bedroom usage.',
    impactMetric: 'Information-rich marketplace gallery designed to build buyer trust and conversions',
    deliverables: 'Hero cover image, Feature infographics & Lifestyle usage slides',
  },
  'bao-bi-bot-ve-sinh-da-nang-revio': {
    title: 'REVIO Multi-Purpose Foam Cleaner',
    note: 'REVIO Foam Cleaner',
    client: 'REVIO',
    imageAlt: 'Label packaging and 3D bottle mockup for REVIO 300ml Foam Cleaner',
    description:
      'Packaging label and 3D bottle mockup for REVIO 300ml Nano Foam Cleaner tailored for sneakers, leather bags, jackets, and car interiors in a crisp navy-and-white technical layout.',
    impactMetric: 'Print-ready ingredient hierarchy, usage icons, and clean front-of-pack branding',
    deliverables: 'Complete print label layout & 3D aerosol bottle mockup',
  },
  'bao-bi-nuoc-giat-xa-alola': {
    title: 'Alola Premium Laundry Detergent',
    note: 'Alola Laundry Detergent',
    client: 'Alola',
    imageAlt: '3.6L spout pouch packaging and mockup for Alola Premium Laundry Detergent',
    description:
      '3.6L spout-pouch packaging design and mockups for Alola Premium Laundry Detergent across Morning Sun (10x Deep Clean) and Perfume (72H Scent) variants, unified by flowing silk ribbons and instant color coding.',
    impactMetric: 'Stronger supermarket shelf standout and scalable multi-scent architecture',
    deliverables: '2-variant pouch artwork & 3.6L spout pouch mockups',
  },
  'bao-bi-chai-tay-da-nang-super-clean': {
    title: 'Super Clean Multi-Purpose Spray',
    note: 'Super Clean Spray',
    client: 'Super Clean',
    imageAlt: 'Front-and-back label and 500ml spray bottle mockup for Super Clean Mild Lemon',
    description:
      'Front-and-back labels and 500ml spray bottle mockup for Super Clean Mild Lemon multi-purpose cleaner featuring zesty lime-green tones, 4-step usage pictograms, and regulatory print specs.',
    impactMetric: 'Communicates antibacterial grease-cutting power at first glance',
    deliverables: 'Front & back labels + 500ml spray bottle mockup',
  },
  'bao-bi-khu-mui-tu-lanh-forlove': {
    title: 'Forlove Fridge Deodorizer Label',
    note: 'Forlove Fridge Deodorizer',
    client: 'Forlove',
    imageAlt: 'Packaging label and mockup for Forlove 160g Orange Fridge Deodorizer',
    description:
      'Front-and-back label suite and container mockup for Forlove 160g Orange Fridge Deodorizer (up to 70 days freshness) featuring crisp fresh-food photography, vibrant citrus tones, and clean Vietnamese–Japanese bilingual specs.',
    impactMetric: 'Spotlights food-freshness benefits with standout retail and e-commerce presence',
    deliverables: 'Front & back labels + Product container mockup',
  },
  'bao-bi-nen-thom-hoa-sen-light-life': {
    title: 'Light Life Lotus Scented Candle',
    note: 'Light Life Candle Packaging',
    client: 'Light Life',
    imageAlt: 'Box dieline, lid and base labels, and mockup for Light Life Lotus Candle',
    description:
      'Folding box dieline, 83×83mm lid label, 114×114mm base label, and 3D mockup for Light Life 78g Dried Lotus Scented Candle illustrated with delicate pink lotus blooms and Ao Dai artwork on serene jade.',
    impactMetric: 'Elevates gift-ready appeal with seamless box-to-jar visual harmony',
    deliverables: 'Box dieline, Jar lid & base labels + 3D mockup',
  },
  'bao-bi-nuoc-rua-chen-super-clean': {
    title: 'Super Clean Dishwashing Labels',
    note: 'Super Clean Dishwashing',
    client: 'Super Clean',
    imageAlt: 'Lemon and Rice variant labels and 750ml bottle mockup for Super Clean Dishwashing Liquid',
    description:
      'Dual-variant front-and-back labels (Lemon & Rice) and 750ml bottle mockup for Super Clean Dishwashing Liquid crafted with friendly family illustration highlighting organic grease removal and 2× faster rinsing.',
    impactMetric: 'Clear scent differentiation optimized for everyday FMCG shelf readability',
    deliverables: '2-variant front & back labels + 750ml bottle mockup',
  },
  'bao-bi-sap-thom-treo-phong-forlove': {
    title: 'Forlove Wax Sachet Gift Packaging',
    note: 'Forlove Wax Sachet Card',
    client: 'Forlove',
    imageAlt: 'Front-and-back 7x10cm gift card and pouch mockup for Forlove Vanilla & Rose Wax Sachets',
    description:
      'Double-sided 7×10cm gift card and ribbon-pouch mockup for Forlove dried-flower wax sachets in Vanilla & Rose variants, adorned with delicate butterfly and floral artwork designed for gifting.',
    impactMetric: 'Delivers a thoughtful unboxing experience with a writable front greeting card',
    deliverables: '2-variant double-sided cards & Ribbon pouch mockup',
  },
  'bao-bi-tui-zip-vien-sach-bon-cau-super-clean': {
    title: 'Super Clean Toilet Tabs Zip Pouch',
    note: 'Super Clean Zip Pouch',
    client: 'Super Clean',
    imageAlt: 'Zip pouch dieline for 12-tab 600g Peach & Rose Super Clean Toilet Bowl Cleaner',
    description:
      'Precision 185×220mm zip-pouch dieline and finished mockups for Super Clean 12-tab (600g) Toilet Bowl Cleaner in Peach Blossom & Rose variants, highlighting 20 days per tab and 4,200 flushes.',
    impactMetric: 'Production-ready dieline paired with clear benefit hierarchy for retail shelves',
    deliverables: '2-variant zip-pouch dielines & Front/back product mockups',
  },
};

export function getLocalizedProject<T extends LocalizableProject>(
  project: T,
  locale: Locale
): T {
  if (locale !== 'en') return project;
  const translated = PROJECT_TRANSLATIONS_EN[project.id];
  if (!translated) return project;
  return {
    ...project,
    title: translated.title,
    note: translated.note,
    client: translated.client,
    description: translated.description,
    impactMetric: translated.impactMetric,
    deliverables: translated.deliverables,
    imageAlt: translated.imageAlt,
  };
}
