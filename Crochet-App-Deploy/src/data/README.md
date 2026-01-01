# Data Management with JSON Files

## 📄 Zero Configuration Setup!

Your store now uses **simple JSON files** for data - no cloud setup needed!

## Managing Products

Edit `products.json` to add/edit/remove products:

```json
{
  "id": "7",
  "name": "Your Product Name",
  "description": "Detailed description here",
  "price": 29.99,
  "category": "Bags",
  "imageUrl": "https://your-image-url.com/image.jpg",
  "stock": 10,
  "featured": true,
  "createdAt": "2025-01-01"
}
```

### Fields Explained:

- **id**: Unique identifier (use numbers: "1", "2", "3", etc.)
- **name**: Product name shown to customers
- **description**: Full product description
- **price**: Price in dollars (use decimal: 29.99)
- **category**: Category name (Bags, Accessories, Hats, etc.)
- **imageUrl**: Link to product image (use https:// URL)
- **stock**: Number of items available
- **featured**: `true` to show in Featured section, `false` otherwise
- **createdAt**: Date created (YYYY-MM-DD format)

### Where to Host Images:

**Free Options:**
1. **Imgur** (https://imgur.com) - Upload, copy direct link
2. **ImgBB** (https://imgbb.com) - Simple image hosting
3. **Cloudinary** (https://cloudinary.com) - Free tier available
4. **Your own domain** - Upload to your website

**Or use placeholder:**
```
https://placehold.co/600x600/9333ea/white?text=Product+Name
```

## Viewing Orders

All orders are saved to `orders.json`:

```json
{
  "orderId": "ORD1735689123456",
  "date": "2025-01-01T10:30:00.000Z",
  "customerName": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "address": "123 Main St, City, State, ZIP",
  "items": [
    {
      "productId": "1",
      "name": "Crochet Tote Bag",
      "quantity": 2,
      "price": 29.99
    }
  ],
  "total": 59.98,
  "status": "Pending"
}
```

### Managing Orders:

1. **View Orders**: Open `orders.json` in any text editor
2. **Export Orders**: Copy to Excel/Google Sheets for analysis
3. **Update Status**: Change "Pending" to "Shipped" or "Completed"
4. **Archive Old Orders**: Copy to a backup file and clear orders.json

## Switching to Google Sheets (Optional)

If you want to use Google Sheets instead:

1. Follow setup in `.env.example`
2. Add Google Sheets credentials to `.env.local`
3. The app will automatically switch to Google Sheets
4. JSON files become backup if Google Sheets fails

## Tips

✅ **Back up regularly**: Copy both JSON files before making changes
✅ **Valid JSON**: Use a JSON validator if you get errors
✅ **Images**: Use consistent image sizes (600x600 recommended)
✅ **IDs must be unique**: Each product needs a different ID
✅ **Test changes**: After editing, refresh the website to see updates

## Adding Your First Product

1. Open `products.json`
2. Copy an existing product entry
3. Change the `id` to a new number
4. Update all fields with your product info
5. Save the file
6. Refresh your website - new product appears!

## Example Product Entry

```json
{
  "id": "7",
  "name": "Custom Crochet Pillow",
  "description": "Decorative pillow with intricate crochet pattern. Perfect for any living room or bedroom.",
  "price": 34.99,
  "category": "Home",
  "imageUrl": "https://placehold.co/600x600/9333ea/white?text=Pillow",
  "stock": 6,
  "featured": false,
  "createdAt": "2025-01-01"
}
```

---

**Need help?** Check the main README.md or ask for support!
