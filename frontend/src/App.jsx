import { useState, useRef } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Typography,
  Card,
  CardContent,
  Alert,
  IconButton,
  Chip,
  LinearProgress,
  Fade,
  Slide,
  Zoom,
} from '@mui/material';
import {
  CloudUpload,
  CameraAlt,
  Close,
  CheckCircle,
  Warning,
  LocalHospital,
  ImageSearch,
  Analytics,
} from '@mui/icons-material';
import axios from 'axios';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setResults(null);
      setError(null);
    }
  };

  const handleCameraCapture = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setResults(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(
        'http://localhost:8000/api/analyze',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setResults(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Failed to analyze image. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setResults(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const getSeverityColor = (severity) => {
    if (severity?.includes('High')) return 'error';
    if (severity?.includes('Moderate')) return 'warning';
    if (severity?.includes('Low')) return 'info';
    return 'success';
  };

  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-300 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <Box className="relative z-10 backdrop-blur-sm bg-white/10 shadow-lg px-4 py-4 flex items-center justify-between border-b border-white/20">
        <div className="flex items-center space-x-2">
          <LocalHospital className="text-white text-3xl" />
          <Typography variant="h5" className="font-bold text-white drop-shadow-lg">
            AI X-Ray Analyzer
          </Typography>
        </div>
        {(preview || results) && (
          <IconButton
            onClick={handleReset}
            size="small"
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white"
          >
            <Close />
          </IconButton>
        )}
      </Box>

      {/* Loading Bar */}
      {loading && (
        <LinearProgress
          className="absolute top-[72px] left-0 right-0 z-20"
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            '& .MuiLinearProgress-bar': {
              backgroundColor: 'white'
            }
          }}
        />
      )}

      {/* Main Content */}
      <Box className="relative z-10 flex-1 overflow-y-auto p-4">
        {!preview && !results && (
          <Fade in timeout={800}>
            <div className="h-full flex flex-col items-center justify-center space-y-8 px-4">
              {/* Icon with animation */}
              <Zoom in timeout={1000}>
                <div className="relative">
                  <div className="absolute inset-0 bg-white rounded-full blur-2xl opacity-50 animate-pulse"></div>
                  <div className="relative bg-white/20 backdrop-blur-xl rounded-full p-8 border-4 border-white/30">
                    <ImageSearch sx={{ fontSize: 80, color: 'white' }} />
                  </div>
                </div>
              </Zoom>

              {/* Title */}
              <div className="text-center space-y-2">
                <Typography variant="h4" className="font-bold text-white drop-shadow-lg">
                  Upload X-Ray Image
                </Typography>
                <Typography variant="body1" className="text-white/90 drop-shadow">
                  Get instant AI-powered pneumonia detection
                </Typography>
              </div>

              {/* Upload Buttons */}
              <div className="flex flex-col space-y-4 w-full max-w-sm">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                <Button
                  variant="contained"
                  startIcon={<CloudUpload />}
                  onClick={() => fileInputRef.current.click()}
                  fullWidth
                  size="large"
                  className="bg-white hover:bg-gray-100 text-indigo-600 font-semibold py-4 rounded-xl shadow-2xl transform transition hover:scale-105"
                  sx={{
                    backgroundColor: 'white',
                    color: '#4f46e5',
                    '&:hover': {
                      backgroundColor: '#f3f4f6',
                      transform: 'scale(1.05)',
                    },
                    textTransform: 'none',
                    fontSize: '1.1rem',
                  }}
                >
                  Choose from Gallery
                </Button>

                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraCapture}
                  style={{ display: 'none' }}
                />
                <Button
                  variant="outlined"
                  startIcon={<CameraAlt />}
                  onClick={() => cameraInputRef.current.click()}
                  fullWidth
                  size="large"
                  className="backdrop-blur-xl font-semibold py-4 rounded-xl shadow-xl transform transition hover:scale-105"
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    borderWidth: 2,
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.3)',
                      borderColor: 'white',
                      transform: 'scale(1.05)',
                    },
                    textTransform: 'none',
                    fontSize: '1.1rem',
                  }}
                >
                  Take Photo
                </Button>
              </div>

              {/* Features */}
              <div className="flex flex-wrap justify-center gap-4 mt-8">
                <Chip
                  icon={<CheckCircle sx={{ color: 'white !important' }} />}
                  label="AI Powered"
                  className="backdrop-blur-xl bg-white/20 text-white border-white/30"
                  sx={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }}
                />
                <Chip
                  icon={<CheckCircle sx={{ color: 'white !important' }} />}
                  label="Instant Results"
                  className="backdrop-blur-xl bg-white/20 text-white border-white/30"
                  sx={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }}
                />
                <Chip
                  icon={<CheckCircle sx={{ color: 'white !important' }} />}
                  label="HIPAA Compliant"
                  className="backdrop-blur-xl bg-white/20 text-white border-white/30"
                  sx={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }}
                />
              </div>
            </div>
          </Fade>
        )}

        {preview && !results && (
          <Slide direction="up" in timeout={500}>
            <div className="flex flex-col items-center space-y-6 max-w-2xl mx-auto">
              <Card className="w-full backdrop-blur-xl bg-white/10 border-2 border-white/20 shadow-2xl rounded-2xl overflow-hidden">
                <CardContent className="p-6">
                  <div className="relative">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-80 object-contain rounded-xl bg-gradient-to-br from-gray-800 to-gray-900"
                    />
                    <div className="absolute top-2 right-2 backdrop-blur-sm bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                      Preview
                    </div>
                  </div>
                </CardContent>
              </Card>

              {error && (
                <Fade in>
                  <Alert
                    severity="error"
                    className="w-full backdrop-blur-xl bg-red-500/90 text-white border-0 rounded-xl"
                    sx={{
                      '& .MuiAlert-icon': { color: 'white' },
                      boxShadow: '0 10px 40px rgba(239, 68, 68, 0.3)'
                    }}
                  >
                    {error}
                  </Alert>
                </Fade>
              )}

              <Button
                variant="contained"
                onClick={handleUpload}
                disabled={loading}
                fullWidth
                size="large"
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Analytics />}
                className="bg-white hover:bg-gray-100 text-indigo-600 font-bold py-5 rounded-xl shadow-2xl transform transition hover:scale-105"
                sx={{
                  backgroundColor: 'white',
                  color: '#4f46e5',
                  '&:hover': {
                    backgroundColor: '#f3f4f6',
                    transform: 'scale(1.05)',
                  },
                  '&:disabled': {
                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                    color: '#9ca3af',
                  },
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                }}
              >
                {loading ? 'Analyzing X-Ray...' : 'Analyze X-Ray'}
              </Button>
            </div>
          </Slide>
        )}

        {results && (
          <Slide direction="up" in timeout={500}>
            <div className="flex flex-col items-center space-y-6 max-w-2xl mx-auto">
              {/* Image Preview Card */}
              <Zoom in timeout={600}>
                <Card className="w-full backdrop-blur-xl bg-white/10 border-2 border-white/20 shadow-2xl rounded-2xl overflow-hidden">
                  <CardContent className="p-4">
                    <img
                      src={preview}
                      alt="Analyzed"
                      className="w-full h-64 object-contain rounded-xl bg-gradient-to-br from-gray-800 to-gray-900"
                    />
                  </CardContent>
                </Card>
              </Zoom>

              {/* Results Card */}
              <Zoom in timeout={800}>
                <Card className="w-full backdrop-blur-xl bg-white/95 shadow-2xl rounded-2xl overflow-hidden border-2 border-white/50">
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4">
                    <Typography variant="h5" className="font-bold text-white flex items-center">
                      <Analytics className="mr-2" />
                      Analysis Results
                    </Typography>
                  </div>
                  <CardContent className="p-6 space-y-6">
                    {/* Pneumonia */}
                    {results.detections?.Pneumonia && (
                      <Fade in timeout={1000}>
                        <Box className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-indigo-100 shadow-lg transform transition hover:scale-[1.02]">
                          <div className="flex items-center justify-between mb-3">
                            <Typography variant="h6" className="font-bold text-gray-800 flex items-center">
                              <LocalHospital className="mr-2 text-indigo-600" />
                              Pneumonia
                            </Typography>
                            {results.detections.Pneumonia.detected ? (
                              <Warning className="text-red-500 text-3xl animate-pulse" />
                            ) : (
                              <CheckCircle className="text-green-500 text-3xl" />
                            )}
                          </div>
                          <div className="mb-3">
                            <Typography variant="caption" className="text-gray-600 font-semibold">
                              Confidence Level
                            </Typography>
                            <Typography variant="h4" className="font-bold text-indigo-600">
                              {results.detections.Pneumonia.confidence}
                            </Typography>
                          </div>
                          <Chip
                            label={results.detections.Pneumonia.severity}
                            color={getSeverityColor(results.detections.Pneumonia.severity)}
                            className="font-semibold"
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.9rem',
                              padding: '20px 12px'
                            }}
                          />
                        </Box>
                      </Fade>
                    )}

                    {/* Tuberculosis */}
                    {results.detections?.Tuberculosis && (
                      <Fade in timeout={1200}>
                        <Box className="p-5 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-100 shadow-lg transform transition hover:scale-[1.02]">
                          <div className="flex items-center justify-between mb-3">
                            <Typography variant="h6" className="font-bold text-gray-800 flex items-center">
                              <LocalHospital className="mr-2 text-purple-600" />
                              Tuberculosis
                            </Typography>
                            {results.detections.Tuberculosis.detected ? (
                              <Warning className="text-red-500 text-3xl animate-pulse" />
                            ) : (
                              <CheckCircle className="text-green-500 text-3xl" />
                            )}
                          </div>
                          <div className="mb-3">
                            <Typography variant="caption" className="text-gray-600 font-semibold">
                              Confidence Level
                            </Typography>
                            <Typography variant="h4" className="font-bold text-purple-600">
                              {results.detections.Tuberculosis.confidence}
                            </Typography>
                          </div>
                          {results.detections.Tuberculosis.note && (
                            <Alert severity="info" className="mb-3 rounded-xl">
                              <Typography variant="body2" className="text-sm">
                                {results.detections.Tuberculosis.note}
                              </Typography>
                            </Alert>
                          )}
                          <Chip
                            label={results.detections.Tuberculosis.severity}
                            color={getSeverityColor(results.detections.Tuberculosis.severity)}
                            className="font-semibold"
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.9rem',
                              padding: '20px 12px'
                            }}
                          />
                        </Box>
                      </Fade>
                    )}

                    {/* Recommendation */}
                    {results.summary?.recommendation && (
                      <Fade in timeout={1400}>
                        <Alert
                          severity={results.summary.any_condition_detected ? 'warning' : 'success'}
                          className="rounded-2xl shadow-lg border-2"
                          sx={{
                            fontSize: '1rem',
                            '& .MuiAlert-icon': { fontSize: '2rem' }
                          }}
                        >
                          <Typography variant="body1" className="font-semibold">
                            {results.summary.recommendation}
                          </Typography>
                        </Alert>
                      </Fade>
                    )}
                  </CardContent>
                </Card>
              </Zoom>

              <Button
                variant="outlined"
                onClick={handleReset}
                fullWidth
                size="large"
                className="backdrop-blur-xl font-bold py-4 rounded-xl shadow-xl transform transition hover:scale-105"
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  borderWidth: 2,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    borderColor: 'white',
                    transform: 'scale(1.05)',
                  },
                  textTransform: 'none',
                  fontSize: '1.1rem',
                }}
              >
                Analyze Another Image
              </Button>
            </div>
          </Slide>
        )}
      </Box>

      {/* Footer */}
      <Box className="relative z-10 backdrop-blur-sm bg-white/10 px-4 py-3 text-center border-t border-white/20">
        <Typography variant="caption" className="text-white/90 font-medium drop-shadow">
          ⚠️ For educational purposes only. Always consult a healthcare professional.
        </Typography>
      </Box>
    </div>
  );
}

export default App;
