# X-Ray Analysis API

FastAPI application using **TorchXRayVision** with **OpenCV C-optimized preprocessing** to detect **Pneumonia** and **Tuberculosis** from chest X-ray images.

## Features

### Advanced Image Preprocessing (OpenCV C-Optimized)
- **CLAHE** - Enhances local contrast for better pathology detection
- **Non-local Means Denoising** - Removes noise while preserving edges
- **Morphological Operations** - Enhances lung structures
- **Edge Enhancement** - Improves detection of infiltrates
- **Adaptive Sharpening** - Better feature extraction

### API Features
- Rate limiting (10 requests/minute)
- CORS enabled for frontend integration
- Comprehensive JSON responses
- Medical recommendations based on severity

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

**Note**: MinGW warnings are expected and safe to ignore. OpenCV uses C-optimized functions for better performance.

### 2. Run the API

```bash
uvicorn main:app --reload
```

API available at `http://localhost:8000`

### 3. Test the API

```bash
# Interactive documentation (browser)
http://localhost:8000/docs

# Test with curl
curl -X POST "http://localhost:8000/api/analyze" -F "file=@xray.jpg"
```

## API Endpoints

### POST /api/analyze
Upload X-ray image for Pneumonia and TB detection.

**Example:**
```bash
curl -X POST "http://localhost:8000/api/analyze" -F "file=@chest_xray.jpg"
```

**Response:**
```json
{
  "status": "success",
  "detections": {
    "Pneumonia": {
      "probability": 0.72,
      "percentage": 72.0,
      "detected": true,
      "severity": "Moderate Confidence Detection"
    },
    "Tuberculosis": {
      "probability": 0.14,
      "percentage": 14.0,
      "detected": false,
      "severity": "Likely Clear"
    }
  },
  "summary": {
    "recommendation": "Pneumonia detected. Medical consultation recommended."
  }
}
```

### GET /health
Check API status and model availability.

### GET /
API information and available endpoints.

## Technical Details

- **Model**: TorchXRayVision DenseNet-121
- **Preprocessing**: OpenCV with C++ optimizations
- **Input**: 224x224 grayscale images
- **Detections**: Pneumonia and Tuberculosis only

### Preprocessing Pipeline

1. Image decoding (OpenCV)
2. Non-local Means Denoising
3. CLAHE (8x8 tiles, clip 2.0)
4. Morphological enhancement
5. Gaussian blur
6. Normalization
7. Cubic interpolation resize
8. Adaptive sharpening
9. Final normalization

## Requirements

- Python 3.8+
- Dependencies listed in requirements.txt
- Optional: CUDA-capable GPU for faster inference

## Medical Disclaimer

⚠️ **For educational and research purposes only. Not for medical diagnosis.**

Results should not replace professional medical consultation.

## Project Structure

```
fyp/
├── main.py              # FastAPI application with all logic
├── requirements.txt     # Dependencies
└── README.md           # This file
```

## Performance

- GPU: ~100-200ms per image
- CPU: ~500-1000ms per image
- First request: Slower (model loading)

## Support

Visit `http://localhost:8000/docs` for interactive API documentation.
