### Fridge management app

### Setup

Requirements: Node.js 22.12 or newer.

1. Install dependencies and create the local `.env` from an example:

   ```
   npm run setup
   ```

2. Open local `.env` and set your API keys.

3. Start the app:

   ```
   npm run dev
   ```

   To run netlify server functions locally:

   ```
   npm run dev:netlify
   ```

### Technologies

- React + Vite (JavaScript)
- Tailwind CSS + shadcn/ui (Radix UI)
- localStorage offline cache, with inventory and reminders synced through Netlify Blobs
- zxing (barcode scanning) and Tesseract.js (expiry date OCR)
- onnxruntime-web (runs the waste-prediction model in the browser)
- Netlify (hosting and serverless functions) with the Gemini API
- Python, pandas, scikit-learn and skl2onnx (model training and export)

### Project structure

| File | Description |
|---|---|
| `/data` | Simulated 12-month fridge history, product catalogue and the script that generates them (AI-written, see `DATA_README.md`) |
| `/model` | Notebook that trains the waste model, plus the exported `model.onnx` and `model_columns.json` |
| `src/lib/storage.js` | Read/write the browser inventory cache and persistent notifications |
| `src/lib/expiry.js` | Date-safe shelf-life prediction and food status calculations |
| `src/lib/expirationNotifications.js` | One-day reminder creation and duplicate prevention |
| `netlify/functions/expiration-check.js` | Scheduled server-side expiration check |
| `netlify/functions/fridge-sync.js` | Per-browser inventory and notification sync endpoint |
| `src/lib/utils.js` | shadcn helper |
| `src/lib/predict.js` | Replaceable prediction boundary for the dashboard |
| `src/lib/openFoodFacts.js` | TODO: barcode lookup (name, category, image) |
| `src/lib/gemini.js` | TODO: Netlify function (recipes, shelf life after opening) |
| `src/lib/barcode.js` | TODO: barcode scanning with zxing |
| `src/lib/ocr.js` | TODO: expiry date reading with Tesseract.js |
| `src/components/FridgeList.jsx` | Fridge items list |
| `src/components/AddItem.jsx` | TODO: add item form (scan or manual) |
| `src/components/BarcodeScanner.jsx` | TODO: camera view for barcodes |
| `src/components/DateScanner.jsx` | TODO: camera view for expiry dates |
| `src/components/Recipes.jsx` | TODO: recipe suggestions |
| `src/components/ui/` | shadcn components |

## Expiration tracking and reminders

Food added from the dashboard is saved in browser storage and synchronized to a private per-browser profile in Netlify Blobs. Product shelf lives come from `data/products_catalogue.json`; uncatalogued products use category estimates. Expiration dates are calendar dates interpreted in the device timezone.

The deployed Netlify function `expiration-check` runs every 15 minutes. It checks inventory in Netlify Blobs, creates one persistent reminder for an item on the local calendar day before expiration, and uses an atomic create-only write keyed by item and expiration date to prevent duplicates. The dashboard syncs reminders on launch, focus, and once per minute, so a reminder created while the app is closed appears when it is next opened. Updating an expiration date or removing an item clears its obsolete unread reminder. Read reminders remain in the notification history.

### Local development and deployment

1. Link the checkout to the intended Netlify site with `netlify link` so local functions can use that site's Blobs store.
2. Run `npm run dev:netlify` to use the Vite app and Netlify functions together. `npm run dev` alone serves the browser-only cache; its sync requests will retry when Netlify functions are available.
3. Deploy to Netlify. The `expiration-check` scheduled function is registered from its `*/15 * * * *` schedule and runs independently of the browser. Netlify Blobs creates the `food-expiration` store on first use; no schema migration or extra environment variable is required.
4. Run `npm test`, `npm run lint`, and `npm run build` for local checks.

Each browser profile has an unguessable UUID capability token stored locally; no name, email, or account details are collected. This app has no account system, so inventory does not automatically follow a user to another browser or device.
