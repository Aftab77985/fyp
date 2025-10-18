# X-Ray Analysis Frontend

React-based frontend for the X-Ray Analysis API with Tailwind CSS and Material-UI.

## Features

- 📱 **Mobile-First Design**: Fully responsive and mobile-compatible
- 📷 **Camera Support**: Take photos directly or upload from gallery
- 🎨 **Modern UI**: Built with Material-UI and Tailwind CSS
- 🚫 **Non-Scrollable SPA**: Fixed height, single page application
- ⚡ **Real-time Analysis**: Instant X-ray analysis results
- 🎯 **Pneumonia Detection**: Get confidence scores and recommendations

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Usage

1. **Start the Backend API**: Ensure the backend API is running at `http://localhost:8000`
   ```bash
   cd ..
   python main.py
   ```

2. **Start the Frontend**:
   ```bash
   npm run dev
   ```

3. **Open in Browser**: Navigate to `http://localhost:5173`

## Features

### Upload Options
- **Choose File**: Select an X-ray image from your device
- **Take Photo**: Use your device camera to capture an X-ray (mobile only)

### Results Display
- Pneumonia detection with confidence percentage
- Tuberculosis status (note: not available in current model)
- Color-coded severity indicators
- Medical recommendations
- Clear visual feedback

## Tech Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Material-UI (MUI)**: React component library
- **Axios**: HTTP client for API calls

## API Endpoint

The frontend connects to: `http://localhost:8000/api/analyze`

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist` folder.

## Mobile Compatibility

- Fully responsive design
- Touch-friendly interface
- Camera access on mobile devices
- Fixed viewport (no scrolling)
- Optimized for small screens

## Notes

- **Educational Purpose Only**: This tool is for educational purposes and should not replace professional medical diagnosis.
- **Backend Required**: The backend API must be running for the frontend to work.
- **CORS Configured**: The backend allows all origins by default (change in production).
