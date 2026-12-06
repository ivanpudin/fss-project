### Fridge management app

### Setup

Requirements: Node.js.

1. Install dependencies and create the local `.env` from an example:

   ```
   npm run setup
   ```

2. Open local `.env` and set your Groq API key.

3. Start the app:

   ```
   npm run dev
   ```

   To run Netlify server functions locally:

   ```
   npm run dev:netlify
   ```

### Technologies

- React + Vite (JavaScript)
- Tailwind CSS + shadcn/ui (Radix UI)
- localStorage as the app's storage
- zxing (barcode scanning) and Tesseract.js (expiry date OCR)
- onnxruntime-web (runs the waste-prediction model in the browser)
- Netlify (hosting and serverless functions) with Groq API
- Python, pandas, scikit-learn and skl2onnx (model training and export)

### Project structure

| File | Description |
|---|---|
| `/data` | Simulated 12-month fridge history, product catalogue and the script that generates them (AI-written, see `DATA_README.md`) |
| `/model` | Notebook that trains the waste model, plus the exported `model.onnx` and `model_columns.json` |
| `/public` | `model.onnx` duplicate for the app; `_redirects` for Netlify page routing |
| `netlify/functions/ai.js` | Server function that calls Groq API (recipes & exp date estimates) |
| `netlify.toml` | Netlify build and local dev settings |
| `src/App.jsx` | Routes and the shared item list (add, update, delete) |
| `src/lib/storage.js` | Reads and writes items in localStorage, fills it with the history on first run |
| `src/lib/expiry.js` | Date helpers |
| `src/lib/itemDisplay.js` | Display helpers |
| `src/lib/predict.js` | Predict items that are likely to be wasted using the trained model |
| `src/lib/openFoodFacts.js` | Barcode lookup |
| `src/lib/barcode.js` | Barcode scan |
| `src/lib/ocr.js` | Exp date OCR with Tesseract.js |
| `src/lib/ai.js` | Calls `netlify/functions/ai.js` |
| `src/lib/utils.js` | shadcn helper |
| `src/components/Home.jsx` | Main page |
| `src/components/History.jsx` | Past items that are not in the fridge anymore |
| `src/components/Notifications.jsx` | Expiry alerts |
| `src/components/FridgeList.jsx` | Items currently in fridge |
| `src/components/ItemDetails.jsx` | Single item view |
| `src/components/AddItem.jsx` | Add item form |
| `src/components/BarcodeScanner.jsx` | Camera view for barcodes |
| `src/components/ExpiryScanner.jsx` | Camera view for expiry dates |
| `src/components/Recipe.jsx` | Recipe suggestion from fridge items |
| `src/components/ui/` | shadcn components |
