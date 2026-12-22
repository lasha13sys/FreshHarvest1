# Fresh Harvest

Responsive agricultural / eco-product website with centralized data management.

## Features

- **Centralized Data Management** - All content stored in single JSON file
- **Dynamic Content Generation** - JavaScript generates HTML from JSON data
- **Sticky Header** with logo + H1 inline
- **Desktop Dropdown Navigation** with hover effects
- **Mobile Hamburger Menu** with dropdown
- **Horizontal Product Slider** with touch/arrow navigation
- **Dynamic Pricing** from JSON configuration
- **Product Detail Pages** with related products
- **Optimized Footer** for mobile and desktop
- **Mobile-first responsive design**

## Project Structure

```
fresh-harvest/
├── index.html              # Main page (dynamic content)
├── pages/
│   ├── product.html        # Single product template (works for all products)
│   ├── about.html          # About page
│   └── contact.html        # Contact page
├── css/
│   └── styles.css          # All styles (mobile-first)
├── js/
│   └── main.js             # Dynamic content generation
├── assets/
│   ├── data/
│   │   ├── products.json   # ALL content data (products, prices, descriptions, etc.)
│   │   └── prices.json     # Legacy price file (optional)
│   └── images/             # Product images
└── README.md
```

## Centralized Data System

All website content is stored in `assets/data/products.json`:

### Structure:

```json
{
  "site": {
    "name": "Fresh Harvest",
    "phone": "+995 599 123 456",
    "email": "info@freshharvest.ge",
    "address": "თბილისი, საქართველო"
  },
  "hero": {
    "title": "FRESH HARVEST",
    "subtitle": "Farm to Table Freshness"
  },
  "about": {
    "title": "ჩვენი შესახებ",
    "story": "...",
    "values": [...],
    "process": [...],
    "team": [...]
  },
  "faq": [...],
  "products": {
    "rukola": {
      "name": "რუკოლა",
      "price": 6.00,
      "currency": "€",
      "unit": "kg",
      "image": "assets/images/rukola.jpg",
      "shortDescription": "...",
      "fullDescription": "...",
      "nutrition": [...],
      "usage": "...",
      "storage": "...",
      "related": ["salati-furclebi", "bazilik", "koriandr", "peterseli"]
    },
    ...
  }
}
```

## How to Edit Content

### Add/Edit a Product:

1. Open `assets/data/products.json`
2. Add new product to `"products"` object:

```json
"new-product": {
  "id": "new-product",
  "name": "ახალი პროდუქტი",
  "slug": "new-product",
  "price": 5.00,
  "currency": "€",
  "unit": "kg",
  "image": "assets/images/new-product.jpg",
  "shortDescription": "მოკლე აღწერა...",
  "fullDescription": "სრული აღწერა...",
  "nutrition": ["ვიტამინი A - 100%", "ვიტამინი C - 50%"],
  "usage": "გამოყენების ინსტრუქცია...",
  "storage": "შენახვის პირობები...",
  "related": ["rukola", "bazilik"]
}
```

3. Add product image to `assets/images/new-product.jpg`
4. Done! No HTML editing needed.

### Change Prices:

Simply edit the `"price"` field in `products.json`:

```json
"rukola": {
  "price": 7.50,  // Change this value
  ...
}
```

### Update Contact Info:

Edit `"site"` section in `products.json`:

```json
"site": {
  "phone": "+995 599 999 999",
  "email": "newemail@freshharvest.ge",
  "address": "ახალი მისამართი"
}
```

### Edit About Page Content:

Edit `"about"` section in `products.json`:

```json
"about": {
  "title": "ახალი სათაური",
  "story": "ახალი ისტორია...",
  "values": [...],
  "process": [...],
  "team": [...]
}
```

## How It Works

1. **Page Load**: JavaScript fetches `products.json`
2. **Content Generation**: Functions generate HTML from JSON data
3. **Dynamic Insertion**: Generated HTML is inserted into page containers

### Homepage Flow:
```
index.html → main.js → fetch products.json → generateProductsSlider() → insert into #dynamic-products
```

### Product Page Flow:
```
product.html?slug=rukola → main.js → fetch products.json → getProduct('rukola') → generateProductDetail() → insert into #dynamic-product-detail
```

## Navigation

All product links use the format:
```
pages/product.html?slug=PRODUCT_SLUG
```

Example:
- `pages/product.html?slug=rukola`
- `pages/product.html?slug=bazilik`

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## GitHub Pages Deployment

1. Push to GitHub repository
2. Go to Settings > Pages
3. Select source branch (main)
4. Site will be available at `https://username.github.io/fresh-harvest/`

## License

© 2025 Fresh Harvest. All rights reserved.
