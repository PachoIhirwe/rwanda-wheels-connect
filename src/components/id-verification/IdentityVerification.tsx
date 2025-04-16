
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";

interface IdentityVerificationProps {
  onComplete?: () => void;
  userType?: "owner" | "renter";
}

const IdentityVerification = ({ onComplete, userType = "renter" }: IdentityVerificationProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    
    if (!selectedFile) {
      return;
    }
    
    // Check file type
    if (!['image/jpeg', 'image/png', 'application/pdf'].includes(selectedFile.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a JPG, PNG, or PDF file.",
        variant: "destructive"
      });
      return;
    }
    
    // Check file size (max 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "File size should not exceed 5MB.",
        variant: "destructive"
      });
      return;
    }
    
    setFile(selectedFile);
    
    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      // For PDF, just show a placeholder
      setPreviewUrl(null);
    }
  };
  
  const handleUpload = async () => {
    if (!file || !user) return;
    
    setIsUploading(true);
    
    try {
      // Create ID documents bucket if it doesn't exist
      const documentType = userType === "owner" ? "driver_license" : "id_document";
      const filePath = `${user.id}/${documentType}_${Date.now()}.${file.name.split('.').pop()}`;
      
      // Upload the file
      const { error: uploadError } = await supabase.storage
        .from('id_documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (uploadError) throw uploadError;
      
      // Get the public URL
      const { data } = supabase.storage
        .from('id_documents')
        .getPublicUrl(filePath);
      
      // Update user profile with verification status
      await supabase
        .from('profiles')
        .update({
          [userType === "owner" ? "license_verified" : "id_verified"]: 'pending',
          [userType === "owner" ? "license_document_url" : "id_document_url"]: data.publicUrl
        })
        .eq('id', user.id);
      
      toast({
        title: "Document uploaded successfully",
        description: "Your document will be verified soon.",
      });
      
      // Mark as verified in the UI
      setIsVerified(true);
      
      // Call the completion callback if provided
      if (onComplete) {
        onComplete();
      }
      
    } catch (error: any) {
      console.error("Error uploading document:", error);
      toast({
        title: "Upload failed",
        description: error.message || "There was an error uploading your document.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <CardTitle>Identity Verification</CardTitle>
        </div>
        <CardDescription>
          {userType === "owner" 
            ? "Please upload a clear photo of your driver's license for verification."
            : "Please upload a government-issued ID for verification."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isVerified ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="h-16 w-16 text-primary mb-4" />
            <h3 className="text-lg font-medium">Document Submitted</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Your document has been uploaded and is pending verification.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="border-2 border-dashed rounded-md p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => document.getElementById('id-document')?.click()}
            >
              {previewUrl ? (
                <div className="flex flex-col items-center">
                  <img 
                    src={previewUrl} 
                    alt="Document preview" 
                    className="max-h-48 object-contain mb-2" 
                  />
                  <p className="text-sm text-muted-foreground">Click to change file</p>
                </div>
              ) : (
                <div className="flex flex-col items-center py-4">
                  <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                  <p className="font-medium">
                    {userType === "owner" 
                      ? "Upload Driver's License"
                      : "Upload ID Document"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    JPG, PNG or PDF (max 5MB)
                  </p>
                </div>
              )}
              
              <input
                type="file"
                id="id-document"
                className="hidden"
                onChange={handleFileChange}
                accept="image/jpeg,image/png,application/pdf"
              />
            </div>
            
            {file && (
              <div className="flex items-center text-sm gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span>Selected: {file.name}</span>
              </div>
            )}
            
            {!file && (
              <div className="flex items-center text-sm gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                <span>
                  {userType === "owner" 
                    ? "A valid driver's license is required to list your car."
                    : "ID verification helps improve safety for all users."}
                </span>
              </div>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleUpload}
          disabled={!file || isUploading || isVerified}
          className="w-full"
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : isVerified ? (
            "Verified"
          ) : (
            "Upload Document"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default IdentityVerification;
