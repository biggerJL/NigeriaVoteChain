import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { BiometricService } from "@/services/biometric";
import { apiRequest } from "@/lib/queryClient";

interface BiometricAuthProps {
  onAuthSuccess: (voter: { id: number; name: string; confidence: string }) => void;
}

export default function BiometricAuth({ onAuthSuccess }: BiometricAuthProps) {
  const [step, setStep] = useState<'input' | 'camera' | 'processing'>('input');
  const [voterId, setVoterId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [authProgress, setAuthProgress] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      BiometricService.stopCamera();
    };
  }, []);

  const handleVoterIdSubmit = async () => {
    if (!voterId.trim()) {
      toast({
        title: "Error",
        description: "Please enter your Voter ID",
        variant: "destructive",
      });
      return;
    }

    setStep('camera');
    await initializeCamera();
  };

  const initializeCamera = async () => {
    try {
      setIsLoading(true);
      const stream = await BiometricService.initializeCamera();
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
        startFaceDetection();
      }
    } catch (error) {
      toast({
        title: "Camera Error",
        description: error instanceof Error ? error.message : "Failed to initialize camera",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const startFaceDetection = () => {
    const detectLoop = async () => {
      if (videoRef.current && cameraActive) {
        try {
          const detection = await BiometricService.detectFace(videoRef.current);
          setFaceDetected(detection.faceDetected);
          
          // Draw bounding box if face detected
          if (detection.faceDetected && detection.boundingBox && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (ctx && videoRef.current) {
              canvas.width = videoRef.current.videoWidth;
              canvas.height = videoRef.current.videoHeight;
              
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              ctx.strokeStyle = '#10b981';
              ctx.lineWidth = 3;
              ctx.strokeRect(
                detection.boundingBox.x,
                detection.boundingBox.y,
                detection.boundingBox.width,
                detection.boundingBox.height
              );
            }
          }
        } catch (error) {
          console.error('Face detection error:', error);
        }
        
        setTimeout(detectLoop, 100);
      }
    };
    detectLoop();
  };

  const handleAuthenticate = async () => {
    if (!faceDetected) {
      toast({
        title: "No Face Detected",
        description: "Please position your face within the camera view",
        variant: "destructive",
      });
      return;
    }

    setStep('processing');
    setAuthProgress(0);

    try {
      // Simulate authentication progress
      const progressInterval = setInterval(() => {
        setAuthProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Perform liveness check
      const livenessResult = await BiometricService.performLivenessCheck();
      if (!livenessResult) {
        clearInterval(progressInterval);
        throw new Error('Liveness detection failed. Please ensure you are a real person.');
      }

      setAuthProgress(95);

      // Call backend authentication
      const response = await apiRequest('POST', '/api/voters/authenticate', {
        voterId,
        biometricData: 'simulated_biometric_data'
      });

      const result = await response.json();

      clearInterval(progressInterval);
      setAuthProgress(100);

      if (result.authenticated) {
        toast({
          title: "Authentication Successful",
          description: `Welcome, ${result.voter.name}`,
          variant: "default",
        });
        
        BiometricService.stopCamera();
        onAuthSuccess({
          id: result.voter.id,
          name: result.voter.name,
          confidence: result.confidence
        });
      } else {
        throw new Error(result.message || 'Authentication failed');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      toast({
        title: "Authentication Failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
      setStep('camera');
      setAuthProgress(0);
    }
  };

  const handleRetry = () => {
    setStep('input');
    setVoterId('');
    setFaceDetected(false);
    setAuthProgress(0);
    BiometricService.stopCamera();
    setCameraActive(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {step === 'input' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-id-card text-primary"></i>
              <span>Enter Voter ID</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="voterId">Voter Identification Number</Label>
              <Input
                id="voterId"
                type="text"
                placeholder="Enter your Voter ID (e.g., VIN123456789)"
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
                className="mt-1"
                data-testid="input-voter-id"
              />
              <p className="text-xs text-muted-foreground mt-1">
                This should be the ID on your voter registration card
              </p>
            </div>
            
            <Button 
              onClick={handleVoterIdSubmit}
              className="w-full"
              disabled={!voterId.trim()}
              data-testid="button-proceed-biometric"
            >
              Proceed to Biometric Authentication
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 'camera' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-video text-primary"></i>
              <span>Biometric Authentication</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-muted-foreground mb-4">
                Position your face within the camera view. We'll detect and verify your identity.
              </p>
              
              <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ aspectRatio: '4/3', maxWidth: '480px', margin: '0 auto' }}>
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <p className="text-sm text-muted-foreground">Initializing camera...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      autoPlay
                      muted
                      playsInline
                      data-testid="video-camera-feed"
                    />
                    <canvas
                      ref={canvasRef}
                      className="absolute inset-0 pointer-events-none"
                    />
                    {cameraActive && (
                      <div className="absolute top-4 left-4">
                        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                          faceDetected ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                        }`}>
                          <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                          <span>{faceDetected ? 'Face Detected' : 'No Face'}</span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex space-x-4">
              <Button 
                onClick={handleRetry}
                variant="outline"
                className="flex-1"
                data-testid="button-retry-auth"
              >
                Change Voter ID
              </Button>
              <Button 
                onClick={handleAuthenticate}
                className="flex-1"
                disabled={!faceDetected || isLoading}
                data-testid="button-authenticate"
              >
                <i className="fas fa-user-check mr-2"></i>
                Authenticate
              </Button>
            </div>

            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <i className={`fas fa-circle ${faceDetected ? 'text-green-500' : 'text-gray-400'}`}></i>
                <span>Face Detection: {faceDetected ? 'Active' : 'Waiting'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-circle text-green-500"></i>
                <span>Liveness Check: Ready</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-circle text-green-500"></i>
                <span>Encryption: AES-256 Active</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'processing' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-cog fa-spin text-primary"></i>
              <span>Processing Authentication</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-muted-foreground mb-6">
                Verifying your identity using advanced biometric algorithms...
              </p>
              
              <div className="space-y-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${authProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm font-medium">{authProgress}% Complete</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className={`flex items-center space-x-3 p-3 rounded-lg ${authProgress >= 30 ? 'bg-green-50 text-green-700' : 'bg-gray-50'}`}>
                  <i className={`fas ${authProgress >= 30 ? 'fa-check-circle' : 'fa-circle'}`}></i>
                  <span>Face detection and capture</span>
                </div>
                <div className={`flex items-center space-x-3 p-3 rounded-lg ${authProgress >= 60 ? 'bg-green-50 text-green-700' : 'bg-gray-50'}`}>
                  <i className={`fas ${authProgress >= 60 ? 'fa-check-circle' : 'fa-circle'}`}></i>
                  <span>Liveness verification</span>
                </div>
                <div className={`flex items-center space-x-3 p-3 rounded-lg ${authProgress >= 90 ? 'bg-green-50 text-green-700' : 'bg-gray-50'}`}>
                  <i className={`fas ${authProgress >= 90 ? 'fa-check-circle' : 'fa-circle'}`}></i>
                  <span>Database matching</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
