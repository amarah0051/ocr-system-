# OCR to Excel Frontend

A modern, beautiful React frontend for the OCR PDF extraction system with margin calculation and currency conversion features.

## Features

### Core Functionality
- 📄 **PDF Upload**: Drag-and-drop or click to upload quote PDFs
- 🚀 **Data Extraction**: Automatic extraction of quote data and line items
- 📊 **Preview Table**: View extracted data before downloading
- ⬇️ **Excel Export**: Download processed data as Excel file

### Advanced Features
- 💰 **Margin Calculation**: Add configurable margin percentage to prices
- 💱 **Currency Conversion**: Convert USD to EUR with custom exchange rate
- ⚙️ **Flexible Export**: Toggle to apply margin to export or keep original prices
- ✨ **Real-time Preview**: See calculations update instantly

## Installation

### Prerequisites
- Node.js 18+ and npm
- Backend API running on `http://localhost:5000`

### Setup

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**:
   Navigate to `http://localhost:3000`

## Usage

### 1. Upload PDF
- Click the upload area or drag a PDF file
- Only PDF files are accepted

### 2. Configure Settings
- **Margin %**: Set profit margin (default: 0)
- **Currency Conversion**: Choose "None" or "USD → EUR"
- **Exchange Rate**: Set USD to EUR rate (default: 0.92)
- **Apply Margin Toggle**: Enable to include margin in export

### 3. Extract Data
- Click "Extract Data" button
- Wait for processing (usually 2-5 seconds)

### 4. Review & Download
- Review extracted data in the preview table
- Check calculated margins and conversions
- Click "Download Excel" to get the output file

## Preview Table Columns

| Column | Description |
|--------|-------------|
| **Item** | Product SKU and description |
| **Quantity** | Number of units |
| **Original Price** | Base price (converted if EUR selected) |
| **Margin Amount** | Calculated margin value |
| **Price + Margin** | Original + Margin |
| **Export Price** | Final price in Excel (based on toggle) |
| **Discount** | Discount percentage |

## API Integration

The frontend expects these backend endpoints:

### POST /api/extract
Upload PDF and extract data.

**Request**: `multipart/form-data` with `file` field

**Response**:
```json
{
  "status": "OK",
  "quote_meta": {
    "quote_no": "Q-220053-2",
    "expiration_date": "12/30/2025"
  },
  "rows": [
    {
      "Internal ID": "Q-220053-2",
      "Currency": "USD",
      "Item": "NK-EGRESS-DIP",
      "Quantity": 10000,
      "Salesprice": 99000.00,
      "Salesdiscount": 0.835,
      "ContractStart": "2025-12-31",
      "ContractEnd": "2028-12-30",
      "Memo (Line)": "Product description"
    }
  ],
  "download_url": "/api/download/abc123"
}
```

### GET /api/download/:fileId
Download the generated Excel file.

**Response**: Excel file blob

## Build for Production

```bash
npm run build
```

Output will be in `dist/` folder.

## Technology Stack

- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **Modern CSS**: Custom styling with CSS variables
- **Fetch API**: Backend communication

## Design Features

- 🎨 Modern dark theme with gradient accents
- ✨ Smooth animations and transitions
- 📱 Fully responsive design
- 🎯 Intuitive UX with clear visual feedback
- 🌈 Glassmorphism effects
- 🔥 Premium aesthetics

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Troubleshooting

### Backend Connection Issues
- Ensure backend is running on `http://localhost:5000`
- Check Vite proxy configuration in `vite.config.js`

### File Upload Fails
- Verify file is a valid PDF
- Check file size (backend may have limits)
- Ensure backend `/api/extract` endpoint is working

### Calculations Not Updating
- Check browser console for errors
- Verify margin and exchange rate are valid numbers
- Refresh the page and try again

## License

MIT
# ocr-system-
