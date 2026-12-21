import type { Product } from "../lib/trade";

export const categories = [
  {
    "name": "Makhana",
    "products": [
      "Raw Handpicked Makhana",
      "Premium / Jumbo Makhana",
      "Roasted & Flavoured Makhana",
      "Bulk & Private Label Makhana"
    ]
  },
  {
    "name": "Food Ingredients",
    "products": [
      "Food Grade Guar Gum Powder",
      "Dehydrated Onion Powder",
      "Jaggery"
    ]
  },
  {
    "name": "Agro & Commodities",
    "products": [
      "Coco Peat",
      "Wheat Flour",
      "1509 Basmati Steam Rice",
      "Sona Masoori Steam Rice"
    ]
  }
] as const;

export const products: Product[] = [
  {
    "id": "raw-plain-makhana",
    "name": "Raw / Plain Makhana",
    "category": "Makhana",
    "summary": "Unseasoned fox nuts for roasting, repacking and food processing.",
    "grades": [
      "4 Suta",
      "5 Suta",
      "6 Suta"
    ],
    "packs": [
      "5 kg bag",
      "10 kg bag",
      "Custom pack"
    ],
    "description": "Choose a size grade for your roasting line or retail pack. The white puffs are supplied plain so you can finish them with your own blend of seasonings.",
    "image": "/images/raw-plain-makhana.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "premium-makhana",
    "name": "Premium Makhana",
    "category": "Makhana",
    "summary": "Selected large puffs in two size grades for retail and wholesale.",
    "grades": [
      "5 Suta",
      "6 Suta"
    ],
    "packs": [
      "100 g pack",
      "250 g pack",
      "5 kg bag",
      "10 kg bag",
      "Custom pack"
    ],
    "description": "Larger puffs with a clean, consistent appearance. Choose a retail pack or request larger bags for your own packing line.",
    "image": "/images/premium-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "jumbo-makhana",
    "name": "Jumbo Makhana",
    "category": "Makhana",
    "summary": "Large, ivory-white puffs selected for size and presentation.",
    "grades": [
      "Jumbo"
    ],
    "packs": [
      "10 kg bag",
      "Retail pack",
      "Custom pack"
    ],
    "description": "For a premium snack range where size is part of the appeal. Specify your preferred diameter and acceptable variation for the team to confirm.",
    "image": "/images/jumbo-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "roasted-makhana",
    "name": "Roasted Makhana",
    "category": "Makhana",
    "summary": "Crisp roasted fox nuts for snack brands and distributors.",
    "grades": [
      "Roasted"
    ],
    "packs": [
      "100 g pouch",
      "Bulk sack",
      "Custom pack"
    ],
    "description": "A roasted finish for ready-to-eat snack ranges. Share the texture and pack weight you need when requesting a sample or quote.",
    "image": "/images/roasted-makhana.webp",
    "family": "Roasted & Flavoured Makhana"
  },
  {
    "id": "peri-peri-makhana",
    "name": "Peri Peri Makhana",
    "category": "Makhana",
    "summary": "Roasted makhana with a lively chilli seasoning.",
    "grades": [
      "Peri Peri"
    ],
    "packs": [
      "100 g pouch",
      "Jar",
      "Private label",
      "Custom pack"
    ],
    "description": "A savoury, spicy option for a flavoured snack range. Include your preferred heat level and ingredient requirements in your enquiry.",
    "image": "/images/peri-peri-makhana.jpeg",
    "family": "Roasted & Flavoured Makhana"
  },
  {
    "id": "cream-onion-makhana",
    "name": "Cream & Onion Makhana",
    "category": "Makhana",
    "summary": "A mellow, savoury blend of cream and onion.",
    "grades": [
      "Cream & Onion"
    ],
    "packs": [
      "100 g pouch",
      "Jar",
      "Private label",
      "Custom pack"
    ],
    "description": "A mild seasoning for retail snack packs. Ask for the ingredient list and allergen information for the proposed formulation.",
    "image": "/images/cream-onion-makhana.webp",
    "family": "Roasted & Flavoured Makhana"
  },
  {
    "id": "mint-masala-makhana",
    "name": "Mint Masala Makhana",
    "category": "Makhana",
    "summary": "Mint and Indian spices on a light, roasted puff.",
    "grades": [
      "Mint Masala"
    ],
    "packs": [
      "100 g pouch",
      "Jar",
      "Private label",
      "Custom pack"
    ],
    "description": "A fresh mint finish with savoury masala. Discuss seasoning strength, pack size and labelling for your destination market.",
    "image": "/images/mint-masala-makhana.jpeg",
    "family": "Roasted & Flavoured Makhana"
  },
  {
    "id": "bulk-makhana",
    "name": "Bulk Makhana",
    "category": "Makhana",
    "summary": "Wholesale quantities for importers, processors and repackers.",
    "grades": [
      "Assorted grades",
      "Specify a grade"
    ],
    "packs": [
      "Bulk sack",
      "Container load",
      "Custom pack"
    ],
    "description": "For larger shipments, tell us the grade mix, total weight and destination port so the export team can plan the consignment.",
    "image": "/images/bulk-makhana.webp",
    "family": "Bulk & Private Label Makhana"
  },
  {
    "id": "private-label-makhana",
    "name": "Private Label Makhana",
    "category": "Makhana",
    "summary": "Choose a finish and discuss packaging under your brand.",
    "grades": [
      "Plain",
      "Roasted",
      "Flavoured"
    ],
    "packs": [
      "Branded pouch",
      "Custom pack"
    ],
    "description": "Choose a base product and share the proposed pack weight, design requirements and destination. Artwork and packing feasibility are confirmed before production.",
    "image": "/images/private-label-makhana.webp",
    "family": "Bulk & Private Label Makhana"
  },
  {
    "id": "makhana-powder",
    "name": "Makhana Powder",
    "category": "Makhana",
    "summary": "Milled fox nuts for food blends and ingredient buyers.",
    "grades": [
      "Custom particle size"
    ],
    "packs": [
      "Bulk pack",
      "Custom pack"
    ],
    "description": "Milled makhana for use in food formulations. Include your target particle size and application so the team can check the specification.",
    "image": "/images/makhana-powder.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "food-grade-guar-gum-powder",
    "name": "Food Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 150,
    "max": 180,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Purity": "99.9%",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Food Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food processing",
    "description": "",
    "image": "/images/food-grade-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "4-suta-classic-fox-nuts",
    "name": "4 Suta Classic Fox Nuts",
    "category": "Makhana",
    "moq": 100,
    "min": 520,
    "max": 620,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Fox Nuts",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks & Food Processing",
      "Shelf Life": "12 Months",
      "Color": "White To Cream",
      "Texture": "Crisp & Light",
      "Purity": "High Purity",
      "Variety": "4 Suta",
      "Grade": "Classic Grade",
      "Size": "Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Classic Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks & Food Processing",
    "description": "Whole Popped Seeds · Crisp & Light · Shelf life of 12 months",
    "image": "/images/4-suta-classic-fox-nuts.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "5-suta-natural-fox-nuts",
    "name": "5 Suta Natural Fox Nuts",
    "category": "Makhana",
    "moq": 100,
    "min": 480,
    "max": 570,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Fox Nuts",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks & Food Products",
      "Shelf Life": "12 Months",
      "Texture": "Crisp & Light",
      "Purity": "Natural & Clean",
      "Variety": "5 Suta",
      "Grade": "Natural Grade",
      "Color": "White To Cream",
      "Size": "Medium-Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Natural Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks & Food Products",
    "description": "Whole Popped Seeds · Crisp & Light · Shelf life of 12 months",
    "image": "/images/5-suta-natural-fox-nuts.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "5-suta-select-phool-makhana",
    "name": "5 Suta Select Phool Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 950,
    "max": 950,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks, Food Processing & Retail",
      "Shelf Life": "12 Months",
      "Texture": "Light & Crisp",
      "Grade": "Select Grade",
      "Color": "White To Cream",
      "Variety": "5 Suta",
      "Purity": "High Purity",
      "Size": "Medium-Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Select Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks, Food Processing & Retail",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/5-suta-select-phool-makhana.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "6-suta-export-quality-makhana",
    "name": "6 Suta Export Quality Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 470,
    "max": 560,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Export, Snacks & Food Processing",
      "Shelf Life": "12 Months",
      "Color": "White To Cream",
      "Texture": "Crisp & Light",
      "Purity": "Export Quality",
      "Variety": "6 Suta",
      "Grade": "Export Quality",
      "Size": "Medium-Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Export Quality"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Export, Snacks & Food Processing",
    "description": "Whole Popped Seeds · Crisp & Light · Shelf life of 12 months",
    "image": "/images/6-suta-export-quality-makhana.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "6-suta-premium-phool-makhana",
    "name": "6 Suta Premium Phool Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 1200,
    "max": 1200,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks, Food Processing & Retail",
      "Shelf Life": "12 Months",
      "Texture": "Light & Crisp",
      "Grade": "Premium Grade",
      "Color": "White To Cream",
      "Variety": "6 Suta",
      "Purity": "High Purity",
      "Size": "Medium-Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks, Food Processing & Retail",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/6-suta-premium-phool-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "6-suta-select-fox-nuts",
    "name": "6 Suta Select Fox Nuts",
    "category": "Makhana",
    "moq": 100,
    "min": 440,
    "max": 530,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Fox Nuts",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks & Food Processing",
      "Shelf Life": "12 Months",
      "Texture": "Crisp & Light",
      "Purity": "High Purity",
      "Variety": "6 Suta",
      "Grade": "Select Grade",
      "Color": "White To Cream",
      "Size": "Medium",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Select Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks & Food Processing",
    "description": "Whole Popped Seeds · Crisp & Light · Shelf life of 12 months",
    "image": "/images/6-suta-select-fox-nuts.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "7-suta-jumbo-phool-makhana",
    "name": "7 Suta Jumbo Phool Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 400,
    "max": 500,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks, Food Processing & Retail",
      "Shelf Life": "12 Months",
      "Texture": "Light & Crisp",
      "Purity": "High Purity",
      "Variety": "7 Suta",
      "Grade": "Jumbo Grade",
      "Color": "White To Cream",
      "Size": "Jumbo",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Jumbo Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks, Food Processing & Retail",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/7-suta-jumbo-phool-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "7-suta-export-grade-makhana",
    "name": "7 Suta Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 410,
    "max": 500,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Export, Snacks & Food Processing",
      "Shelf Life": "12 Months",
      "Grade": "Export Grade",
      "Color": "White To Cream",
      "Texture": "Crisp & Light",
      "Purity": "Export Quality",
      "Variety": "7 Suta",
      "Size": "Medium",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Export Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Export, Snacks & Food Processing",
    "description": "Whole Popped Seeds · Crisp & Light · Shelf life of 12 months",
    "image": "/images/7-suta-export-grade-makhana.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "coco-peat-bricks",
    "name": "Coco Peat Bricks",
    "category": "Agro & Commodities",
    "moq": 100,
    "min": 125,
    "max": 125,
    "unit": "block",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Growing Medium",
      "Material": "Coconut Coir",
      "Colour": "Brown",
      "Usage": "Soil Amendment, Hydroponics, Potting Mix",
      "Packaging": "Compressed Bricks",
      "Weight": "650 Grams Per Brick",
      "Dimensions": "30 X 30 X 10 Cm",
      "Moisture Content": "15-20%",
      "PH Level": "5.5-6.5"
    },
    "grades": [
      "Growing Medium"
    ],
    "packs": [
      "650 g block"
    ],
    "summary": "Soil Amendment, Hydroponics, Potting Mix",
    "description": "",
    "image": "/images/coco-peat-bricks.jpeg",
    "family": "Coco Peat"
  },
  {
    "id": "commercial-guar-gum-powder",
    "name": "Commercial Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 115,
    "max": 140,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Shelf Life": "24 Months",
      "Grade": "Commercial Grade",
      "Application": "Industrial & Commercial Processing",
      "Form": "Fine Powder",
      "Color": "Creamish White",
      "Purity": "98% Min.",
      "Gum Content": "80% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Viscosity": "Standard",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Commercial Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Industrial & Commercial Processing",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/commercial-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "cosmetic-grade-guar-gum-powder",
    "name": "Cosmetic Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 180,
    "max": 250,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Shelf Life": "24 Months",
      "Application": "Cosmetics, Haircare & Personal Care",
      "Type": "Guar Gum Powder",
      "Grade": "Cosmetic Grade",
      "Form": "Fine Powder",
      "Color": "Creamish White",
      "Purity": "High Purity",
      "Texture": "Smooth & Fine",
      "Viscosity": "Medium To High",
      "Moisture Content": "12% Max.",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Cosmetic Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Cosmetics, Haircare & Personal Care",
    "description": "Fine Powder · Smooth & Fine · Shelf life of 24 months",
    "image": "/images/cosmetic-grade-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "dehydrated-onion-powder",
    "name": "Dehydrated Onion Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 120,
    "max": 120,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Shelf Life": "24 Months",
      "Color": "Light Brown",
      "Packaging Type": "Plastic Bag",
      "Usage/Application": "Culinary Seasoning,Flavoring",
      "Type": "Spice",
      "Material": "Onion",
      "Weight": "100 Grams",
      "Storage Conditions": "Cool & Dry Place"
    },
    "grades": [
      "Spice"
    ],
    "packs": [
      "100 g bag",
      "Custom packing"
    ],
    "summary": "Culinary Seasoning,Flavoring",
    "description": "Shelf life of 24 months",
    "image": "/images/dehydrated-onion-powder.jpeg",
    "family": "Dehydrated Onion Powder"
  },
  {
    "id": "edible-guar-gum-powder",
    "name": "Edible Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 150,
    "max": 180,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Gum Content": "85% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Edible Grade",
      "Application": "Food & Beverage Products",
      "Form": "Fine Powder",
      "Color": "Creamish White",
      "Purity": "98% Min.",
      "Texture": "Smooth & Fine",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Edible Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food & Beverage Products",
    "description": "Fine Powder · Smooth & Fine · Shelf life of 24 months",
    "image": "/images/edible-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "extra-large-fox-nuts",
    "name": "Extra Large Fox Nuts",
    "category": "Makhana",
    "moq": 100,
    "min": 550,
    "max": 680,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Fox Nuts",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Premium Snacks & Retail",
      "Shelf Life": "12 Months",
      "Texture": "Light & Crisp",
      "Purity": "High Purity",
      "Variety": "Extra Large",
      "Grade": "Premium Grade",
      "Color": "White To Cream",
      "Size": "Extra Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Premium Snacks & Retail",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/extra-large-fox-nuts.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "fracturing-grade-guar-gum-powder",
    "name": "Fracturing Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 115,
    "max": 145,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Fracturing Grade",
      "Application": "Hydraulic Fracturing & Oilfield Processing",
      "Form": "Fine Powder",
      "Color": "Creamish White",
      "Purity": "98% Min.",
      "Gum Content": "80% Min.",
      "Moisture": "12% Max.",
      "Viscosity": "High Viscosity",
      "Mesh Size": "100-200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Fracturing Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Hydraulic Fracturing & Oilfield Processing",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/fracturing-grade-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "high-viscosity-guar-gum-powder",
    "name": "High Viscosity Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 130,
    "max": 165,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "High Viscosity",
      "Application": "Food, Textile & Industrial Processing",
      "Form": "Fine Powder",
      "Color": "Off White",
      "Purity": "98% Min.",
      "Gum Content": "85% Min.",
      "Moisture": "12% Max.",
      "Viscosity": "5000–6500 CPS",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "High Viscosity"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food, Textile & Industrial Processing",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/high-viscosity-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "hydrocolloid-guar-gum-powder",
    "name": "Hydrocolloid Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 145,
    "max": 180,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Gum Content": "85% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Hydrocolloid Grade",
      "Application": "Food, Beverage & Industrial Formulations",
      "Form": "Fine Powder",
      "Color": "White To Cream",
      "Purity": "98% Min.",
      "Function": "Thickening & Stabilizing",
      "Mesh Size": "100–300 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Hydrocolloid Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food, Beverage & Industrial Formulations",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/hydrocolloid-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "industrial-grade-guar-gum-powder",
    "name": "Industrial Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 120,
    "max": 135,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Shelf Life": "24 Months",
      "Grade": "Industrial Grade",
      "Application": "Textile, Paper & Industrial Processing",
      "Form": "Fine Powder",
      "Color": "Off White To Cream",
      "Purity": "98% Min.",
      "Gum Content": "85% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Viscosity": "Standard To High",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Industrial Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Textile, Paper & Industrial Processing",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/industrial-grade-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "instant-guar-gum-powder",
    "name": "Instant Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 145,
    "max": 180,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Purity": "98% Min.",
      "Gum Content": "85% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Instant Grade",
      "Application": "Food, Beverage & Industrial Formulations",
      "Form": "Fine Powder",
      "Color": "White To Cream",
      "Hydration": "Rapid Hydration",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Instant Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food, Beverage & Industrial Formulations",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/instant-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "jaggery-cubes",
    "name": "Jaggery Cubes",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 110,
    "max": 110,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Shelf Life": "12 Months",
      "Color": "Brown",
      "Packaging Type": "Plastic Bag Or Box",
      "Application": "Cooking, Baking, Sweetening Beverages",
      "Type": "Sweetener",
      "Material": "Jaggery (unrefined Cane Sugar)",
      "Weight": "500 Grams",
      "Dimensions": "10 X 15 X 5 Cm",
      "Origin": "India"
    },
    "grades": [
      "Sweetener"
    ],
    "packs": [
      "500 g bag",
      "500 g box",
      "Custom packing"
    ],
    "summary": "Cooking, Baking, Sweetening Beverages",
    "description": "Shelf life of 12 months",
    "image": "/images/jaggery-cubes.jpeg",
    "family": "Jaggery"
  },
  {
    "id": "jumbo-size-makhana",
    "name": "Jumbo Size Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 560,
    "max": 700,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Premium Snacks & Retail",
      "Shelf Life": "12 Months",
      "Purity": "High Purity",
      "Variety": "Jumbo Size",
      "Grade": "Premium Grade",
      "Color": "White To Cream",
      "Texture": "Light & Crisp",
      "Size": "Jumbo",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Premium Snacks & Retail",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/jumbo-size-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "large-size-phool-makhana",
    "name": "Large Size Phool Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 500,
    "max": 600,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks, Retail & Food Processing",
      "Shelf Life": "12 Months",
      "Variety": "Large Size",
      "Grade": "Premium Grade",
      "Color": "White To Cream",
      "Texture": "Light & Crisp",
      "Purity": "High Purity",
      "Size": "Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks, Retail & Food Processing",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/large-size-phool-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "low-viscosity-guar-gum-powder",
    "name": "Low Viscosity Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 110,
    "max": 130,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Low Viscosity",
      "Application": "Industrial & Processing Applications",
      "Form": "Fine Powder",
      "Color": "Creamish White",
      "Purity": "98% Min.",
      "Gum Content": "80% Min.",
      "Moisture": "12% Max.",
      "Viscosity": "Low To Medium",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Low Viscosity"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Industrial & Processing Applications",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/low-viscosity-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "natural-guar-gum-powder",
    "name": "Natural Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 125,
    "max": 155,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Natural Grade",
      "Application": "Food & Industrial Applications",
      "Form": "Fine Powder",
      "Color": "Creamish White",
      "Purity": "98% Min.",
      "Gum Content": "80% Min.",
      "Texture": "Smooth & Fine",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Natural Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food & Industrial Applications",
    "description": "Fine Powder · Smooth & Fine · Shelf life of 24 months",
    "image": "/images/natural-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "oil-drilling-guar-gum-powder",
    "name": "Oil Drilling Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 110,
    "max": 135,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Application": "Oil & Gas Drilling Fluids",
      "Form": "Fine Powder",
      "Color": "Cream To Pale Yellow",
      "Purity": "98% Min.",
      "Gum Content": "80% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Oil Drilling Grade",
      "Viscosity": "High Viscosity",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Oil Drilling Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Oil & Gas Drilling Fluids",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/oil-drilling-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "organic-guar-gum-powder",
    "name": "Organic Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 170,
    "max": 220,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Color": "Creamish White",
      "Usage/Application": "Organic Food & Natural Products",
      "Product Type": "Guar Gum Powder",
      "Grade": "Organic Grade",
      "Form": "Fine Powder",
      "Purity": "High Purity",
      "Gum Content": "85% Min.",
      "Texture": "Smooth & Fine",
      "Moisture": "12% Max.",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg",
      "Shelf Life": "24 Months"
    },
    "grades": [
      "Organic Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Organic Food & Natural Products",
    "description": "Fine Powder · Smooth & Fine · Shelf life of 24 months",
    "image": "/images/organic-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "pharma-grade-guar-gum-powder",
    "name": "Pharma Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 180,
    "max": 220,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Application": "Pharmaceutical & Healthcare Industries",
      "Form": "Fine Powder",
      "Color": "White To Cream",
      "Purity": "99% Min.",
      "Gum Content": "High",
      "Moisture": "10–12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Pharma Grade",
      "Viscosity": "High Viscosity",
      "Mesh Size": "100–300 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Pharma Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Pharmaceutical & Healthcare Industries",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/pharma-grade-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "premium-4-suta-phool-makhana",
    "name": "Premium 4 Suta Phool Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 600,
    "max": 600,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks, Food Processing & Retail",
      "Shelf Life": "12 Months",
      "Grade": "Premium Grade",
      "Color": "White To Cream",
      "Variety": "4 Suta",
      "Purity": "High Purity",
      "Texture": "Light & Crisp",
      "Size": "Large & Uniform",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks, Food Processing & Retail",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/premium-4-suta-phool-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "premium-guar-gum-powder",
    "name": "Premium Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 155,
    "max": 190,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Premium Grade",
      "Application": "Food & Industrial Formulations",
      "Form": "Fine Powder",
      "Color": "White To Cream",
      "Purity": "99% Min.",
      "Gum Content": "85% Min.",
      "Moisture": "10–12% Max.",
      "Viscosity": "High Viscosity",
      "Mesh Size": "100–300 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food & Industrial Formulations",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/premium-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "pure-guar-gum-powder",
    "name": "Pure Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 145,
    "max": 175,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Gum Content": "High",
      "Moisture": "10–12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Pure Grade",
      "Application": "Food, Pharma & Cosmetic Industries",
      "Form": "Fine Powder",
      "Color": "White",
      "Purity": "99% Min.",
      "Texture": "Smooth & Fine",
      "Mesh Size": "100–300 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Pure Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food, Pharma & Cosmetic Industries",
    "description": "Fine Powder · Smooth & Fine · Shelf life of 24 months",
    "image": "/images/pure-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "refined-guar-gum-powder",
    "name": "Refined Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 145,
    "max": 180,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Moisture": "10–12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Refined Grade",
      "Application": "Food, Pharma & Industrial Applications",
      "Form": "Fine Powder",
      "Color": "White To Cream",
      "Purity": "99% Min.",
      "Gum Content": "85% Min.",
      "Texture": "Smooth & Fine",
      "Mesh Size": "100–300 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Refined Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food, Pharma & Industrial Applications",
    "description": "Fine Powder · Smooth & Fine · Shelf life of 24 months",
    "image": "/images/refined-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "royal-grade-phool-makhana",
    "name": "Royal Grade Phool Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 550,
    "max": 680,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Premium Snacks & Food Processing",
      "Shelf Life": "12 Months",
      "Purity": "Premium Purity",
      "Variety": "Royal Grade",
      "Grade": "Premium Grade",
      "Color": "Bright White To Cream",
      "Texture": "Light & Crisp",
      "Size": "Large & Uniform",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Premium Snacks & Food Processing",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/royal-grade-phool-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "stabilizer-grade-guar-gum-powder",
    "name": "Stabilizer Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 140,
    "max": 170,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Gum Content": "85% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Stabilizer Grade",
      "Application": "Food, Dairy & Beverage Products",
      "Form": "Fine Powder",
      "Color": "Creamish White",
      "Purity": "98% Min.",
      "Viscosity": "Medium To High",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Stabilizer Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food, Dairy & Beverage Products",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/stabilizer-grade-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "superior-grade-makhana",
    "name": "Superior Grade Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 520,
    "max": 650,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks, Retail & Food Processing",
      "Shelf Life": "12 Months",
      "Variety": "Superior Grade",
      "Grade": "Premium Quality",
      "Color": "White To Cream",
      "Texture": "Crisp & Light",
      "Purity": "High Purity",
      "Size": "Large & Uniform",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Quality"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks, Retail & Food Processing",
    "description": "Whole Popped Seeds · Crisp & Light · Shelf life of 12 months",
    "image": "/images/superior-grade-makhana.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "suta-premium-fox-nuts",
    "name": "Suta Premium Fox Nuts",
    "category": "Makhana",
    "moq": 100,
    "min": 390,
    "max": 480,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Fox Nuts",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks & Food Processing",
      "Shelf Life": "12 Months",
      "Color": "White To Cream",
      "Texture": "Light & Crisp",
      "Purity": "High Purity",
      "Variety": "7 Suta",
      "Grade": "Premium Grade",
      "Size": "Medium",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Premium Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks & Food Processing",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/suta-premium-fox-nuts.jpeg",
    "family": "Premium / Jumbo Makhana"
  },
  {
    "id": "textile-grade-guar-gum-powder",
    "name": "Textile Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 115,
    "max": 135,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Purity": "98% Min.",
      "Gum Content": "80% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Textile Grade",
      "Application": "Textile Printing & Fabric Processing",
      "Form": "Fine Powder",
      "Color": "Off White",
      "Viscosity": "Medium To High",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Textile Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Textile Printing & Fabric Processing",
    "description": "Fine Powder · Shelf life of 24 months",
    "reference": true,
    "image": "/images/textile-grade-guar-gum-powder.webp",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "thickening-grade-guar-gum-powder",
    "name": "Thickening Grade Guar Gum Powder",
    "category": "Food Ingredients",
    "moq": 100,
    "min": 135,
    "max": 165,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Application": "Food, Beverage & Industrial Products",
      "Form": "Fine Powder",
      "Color": "Off White",
      "Purity": "98% Min.",
      "Gum Content": "85% Min.",
      "Moisture": "12% Max.",
      "Type": "Guar Gum Powder",
      "Shelf Life": "24 Months",
      "Grade": "Thickening Grade",
      "Viscosity": "High",
      "Mesh Size": "100–200 Mesh",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Thickening Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Food, Beverage & Industrial Products",
    "description": "Fine Powder · Shelf life of 24 months",
    "image": "/images/thickening-grade-guar-gum-powder.jpeg",
    "family": "Food Grade Guar Gum Powder"
  },
  {
    "id": "whole-phool-makhana",
    "name": "Whole Phool Makhana",
    "category": "Makhana",
    "moq": 100,
    "min": 450,
    "max": 550,
    "unit": "kg",
    "details": {
      "Business Type": "Exporter, Supplier, Trader",
      "Type": "Phool Makhana",
      "Form": "Whole Popped Seeds",
      "Usage/Application": "Snacks & Food Processing",
      "Shelf Life": "12 Months",
      "Texture": "Light & Crisp",
      "Purity": "Clean & Natural",
      "Variety": "Whole",
      "Grade": "Standard Grade",
      "Color": "White To Cream",
      "Size": "Medium-Large",
      "Origin": "India",
      "Packaging Size": "10 kg"
    },
    "grades": [
      "Standard Grade"
    ],
    "packs": [
      "10 kg pack",
      "Custom packing"
    ],
    "summary": "Snacks & Food Processing",
    "description": "Whole Popped Seeds · Light & Crisp · Shelf life of 12 months",
    "image": "/images/whole-phool-makhana.jpeg",
    "family": "Raw Handpicked Makhana"
  },
  {
    "id": "wheat-flour",
    "name": "Wheat Flour",
    "category": "Agro & Commodities",
    "family": "Wheat Flour",
    "summary": "Wheat flour for food manufacturers, distributors and bulk buyers.",
    "grades": [
      "Specify requirements"
    ],
    "packs": [
      "Custom packing"
    ],
    "description": "Share your required flour specification, packaging and destination for a tailored bulk quotation.",
    "image": "/images/source.webp",
    "unit": "kg"
  },
  {
    "id": "1509-basmati-steam-rice",
    "name": "1509 Basmati Steam Rice",
    "category": "Agro & Commodities",
    "family": "1509 Basmati Steam Rice",
    "summary": "1509 steam-processed basmati rice for export and wholesale supply.",
    "grades": [
      "1509 Basmati"
    ],
    "packs": [
      "Custom packing"
    ],
    "description": "Request a quotation with your preferred quality specification, packaging and destination.",
    "image": "/images/source.webp",
    "unit": "kg"
  },
  {
    "id": "sona-masoori-steam-rice",
    "name": "Sona Masoori Steam Rice",
    "category": "Agro & Commodities",
    "family": "Sona Masoori Steam Rice",
    "summary": "Sona Masoori steam rice for food businesses and bulk buyers.",
    "grades": [
      "Sona Masoori"
    ],
    "packs": [
      "Custom packing"
    ],
    "description": "Request a quotation with your preferred quality specification, packaging and destination.",
    "image": "/images/source.webp",
    "unit": "kg"
  }
];
