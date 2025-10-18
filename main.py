from fastapi import FastAPI, File, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import torch
import torchxrayvision as xrv
from PIL import Image, ImageOps, ImageFilter, ImageEnhance
import io
from typing import Dict
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize rate limiter
limiter = Limiter(key_func=get_remote_address)

# Initialize FastAPI app
app = FastAPI(
    title="X-Ray Analysis API",
    description="API for detecting Pneumonia and Tuberculosis from chest X-ray images using TorchXRayVision",
    version="1.0.0"
)

# Add rate limit exceeded handler
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your React app's URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model variable
model = None
device = None

@app.on_event("startup")
async def load_model():
    """Load the TorchXRayVision model on startup"""
    global model, device
    try:
        logger.info("Loading TorchXRayVision model...")

        # Set device
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        logger.info(f"Using device: {device}")

        # Load pre-trained DenseNet model
        model = xrv.models.DenseNet(weights="densenet121-res224-all")
        model = model.to(device)
        model.eval()

        logger.info("Model loaded successfully!")
        logger.info(f"Available pathologies: {model.pathologies}")

    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        raise


def preprocess_image(image_bytes: bytes) -> torch.Tensor:
    """
    Simplified preprocessing using PIL for Python 3.14 compatibility

    Uses basic image processing for X-ray analysis

    Args:
        image_bytes: Raw image bytes

    Returns:
        Preprocessed image tensor for Pneumonia and TB detection
    """
    try:
        # Load image using PIL
        img = Image.open(io.BytesIO(image_bytes))

        # Convert to grayscale
        img = img.convert('L')

        logger.info(f"Original image size: {img.size}")

        # Step 1: Enhance contrast (similar to CLAHE but simpler)
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(1.5)

        # Step 2: Equalize histogram for better contrast
        img = ImageOps.equalize(img)

        # Step 3: Slight blur to reduce noise
        img = img.filter(ImageFilter.GaussianBlur(radius=1))

        # Step 4: Sharpen to enhance features
        img = img.filter(ImageFilter.SHARPEN)

        # Step 5: Resize to model input size (224x224) using high-quality resampling
        img = img.resize((224, 224), Image.Resampling.BICUBIC)

        # Step 6: Convert to tensor and normalize
        # Convert PIL image to list of pixels, then to tensor
        import array
        pixel_data = list(img.getdata())

        # Create tensor from pixel data
        img_tensor = torch.tensor(pixel_data, dtype=torch.float32)
        img_tensor = img_tensor.view(224, 224)

        # Normalize to [0, 1] range
        img_tensor = img_tensor / 255.0

        # Normalize using xrv standard (mean=0.5, std=0.5)
        img_tensor = (img_tensor - 0.5) / 0.5

        # Add batch and channel dimensions
        img_tensor = img_tensor.unsqueeze(0).unsqueeze(0)

        logger.info(f"Preprocessed tensor shape: {img_tensor.shape}")
        return img_tensor

    except Exception as e:
        logger.error(f"Error preprocessing image: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Invalid image format: {str(e)}")


def extract_pneumonia_tb_results(predictions, pathologies: list) -> Dict:
    """
    Extract ONLY Pneumonia and Tuberculosis predictions from model output

    Args:
        predictions: Model prediction array
        pathologies: List of pathology names

    Returns:
        Dictionary with ONLY Pneumonia and TB results (guaranteed)
    """
    results = {}

    # Define target pathologies with variations
    target_pathologies = {
        'pneumonia': 'Pneumonia',
        'tuberculosis': 'Tuberculosis',
        'tb': 'Tuberculosis'
    }

    logger.info(f"Available pathologies in model: {pathologies}")

    # Find indices for Pneumonia and TB
    for i, pathology in enumerate(pathologies):
        pathology_lower = pathology.lower().strip()

        # Check if this pathology matches our targets
        if pathology_lower in target_pathologies:
            probability = float(predictions[0, i].item())
            standard_name = target_pathologies[pathology_lower]

            # Avoid duplicates (e.g., both 'TB' and 'Tuberculosis')
            if standard_name not in results:
                results[standard_name] = {
                    'probability': round(probability, 4),
                    'percentage': round(probability * 100, 2),
                    'confidence': f"{round(probability * 100, 2)}%",
                    'detected': probability > 0.5,
                    'severity': get_severity_level(probability)
                }

                logger.info(f"Found {standard_name}: {probability:.4f}")

    # Ensure we always return both conditions (even if not in model)
    if 'Pneumonia' not in results:
        results['Pneumonia'] = {
            'probability': 0.0,
            'percentage': 0.0,
            'confidence': '0.0%',
            'detected': False,
            'severity': 'Not Available',
            'note': 'Pneumonia detection not available in current model'
        }

    if 'Tuberculosis' not in results:
        results['Tuberculosis'] = {
            'probability': 0.0,
            'percentage': 0.0,
            'confidence': '0.0%',
            'detected': False,
            'severity': 'Not Available',
            'note': 'Tuberculosis detection not available in current model'
        }

    return results


def get_severity_level(probability: float) -> str:
    """
    Determine severity level based on probability

    Args:
        probability: Detection probability (0-1)

    Returns:
        Severity level string
    """
    if probability >= 0.8:
        return "High Confidence Detection"
    elif probability >= 0.6:
        return "Moderate Confidence Detection"
    elif probability >= 0.4:
        return "Low Confidence Detection"
    else:
        return "Likely Clear"


def get_recommendation(results: Dict) -> str:
    """
    Generate medical recommendation based on detection results

    Args:
        results: Dictionary containing Pneumonia and TB detection results

    Returns:
        Recommendation string
    """
    pneumonia_detected = results.get('Pneumonia', {}).get('detected', False)
    tb_detected = results.get('Tuberculosis', {}).get('detected', False)

    pneumonia_prob = results.get('Pneumonia', {}).get('probability', 0)
    tb_prob = results.get('Tuberculosis', {}).get('probability', 0)

    if pneumonia_detected and tb_detected:
        return "URGENT: Both Pneumonia and Tuberculosis detected. Immediate medical consultation required."
    elif pneumonia_detected:
        if pneumonia_prob >= 0.7:
            return "HIGH PRIORITY: Pneumonia detected with high confidence. Please consult a healthcare professional immediately."
        else:
            return "Pneumonia detected. Medical consultation recommended for proper diagnosis."
    elif tb_detected:
        if tb_prob >= 0.7:
            return "HIGH PRIORITY: Tuberculosis detected with high confidence. Immediate medical evaluation required."
        else:
            return "Tuberculosis detected. Medical consultation recommended for confirmation and treatment."
    else:
        max_prob = max(pneumonia_prob, tb_prob)
        if max_prob >= 0.3:
            return "No definitive detection, but some indicators present. If symptoms persist, consult a healthcare provider."
        else:
            return "No significant indicators of Pneumonia or Tuberculosis detected. Continue routine health monitoring."


@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "X-Ray Analysis API",
        "status": "running",
        "model": "TorchXRayVision DenseNet121",
        "supported_conditions": ["Pneumonia", "Tuberculosis"],
        "endpoints": {
            "analyze": "/api/analyze (POST)"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "device": str(device)
    }


@app.post("/api/analyze")
@limiter.limit("10/minute")  # Rate limit: 10 requests per minute
async def analyze_xray(request: Request, file: UploadFile = File(...)):
    """
    Analyze chest X-ray image for Pneumonia and Tuberculosis

    Args:
        file: Uploaded X-ray image (JPEG, PNG)

    Returns:
        JSON response with detection results
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        # Read image bytes
        image_bytes = await file.read()

        # Check file size (max 10MB)
        if len(image_bytes) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Image file too large (max 10MB)")

        # Preprocess image
        img_tensor = preprocess_image(image_bytes)
        img_tensor = img_tensor.to(device)

        # Make prediction
        with torch.no_grad():
            predictions = model(img_tensor).cpu()

        # Extract Pneumonia and TB results (guaranteed to return both)
        results = extract_pneumonia_tb_results(predictions, model.pathologies)

        # Prepare enhanced response focused on Pneumonia and Tuberculosis
        response = {
            "status": "success",
            "message": "X-ray analysis complete - Pneumonia and Tuberculosis detection",
            "filename": file.filename,
            "model_info": {
                "name": "TorchXRayVision DenseNet121",
                "preprocessing": "PIL-based (Contrast Enhancement, Histogram Equalization, Sharpening)"
            },
            "detections": {
                "Pneumonia": results.get('Pneumonia', {}),
                "Tuberculosis": results.get('Tuberculosis', {})
            },
            "summary": {
                "any_condition_detected": any(r.get('detected', False) for r in results.values()),
                "conditions_found": [name for name, data in results.items() if data.get('detected', False)],
                "total_conditions_analyzed": len(results),
                "recommendation": get_recommendation(results)
            }
        }

        logger.info(f"Analysis complete for {file.filename}")
        logger.info(f"Pneumonia: {results.get('Pneumonia', {}).get('percentage', 0)}%")
        logger.info(f"Tuberculosis: {results.get('Tuberculosis', {}).get('percentage', 0)}%")

        return JSONResponse(content=response)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
