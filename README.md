### Fridge management app

### Setup

Requirements: Node.js.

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
- localStorage as the app's storage
- zxing (barcode scanning) and Tesseract.js (expiry date OCR)
- onnxruntime-web (runs the waste-prediction model in the browser)
- Netlify (hosting and serverless functions) with the Gemini API
- Python, pandas, scikit-learn and skl2onnx (model training and export)

### Project structure

| File | Description |
|---|---|
| `/data` | Simulated 12-month fridge history, product catalogue and the script that generates them (AI-written, see `DATA_README.md`) |
| `/model` | Notebook that trains the waste model, plus the exported `model.onnx` and `model_columns.json` |
| `src/lib/storage.js` | Read/Write items in localStorage. Fill it with the history on first run |
| `src/lib/utils.js` | shadcn helper |
| `src/lib/predict.js` | TODO: runs the waste model for an item |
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
