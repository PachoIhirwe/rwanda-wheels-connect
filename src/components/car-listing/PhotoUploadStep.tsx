
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X, Plus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface PhotoUploadStepProps {
  images: File[];
  imageURLs: string[];
  setImages: React.Dispatch<React.SetStateAction<File[]>>;
  setImageURLs: React.Dispatch<React.SetStateAction<string[]>>;
}

export const PhotoUploadStep = ({ 
  images, 
  imageURLs, 
  setImages, 
  setImageURLs 
}: PhotoUploadStepProps) => {
  const { toast } = useToast();
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      
      if (images.length + fileArray.length > 6) {
        toast({
          title: "Too many images",
          description: "You can upload a maximum of 6 images",
          variant: "destructive",
        });
        return;
      }
      
      // Create object URLs for preview
      const newImageURLs = fileArray.map(file => URL.createObjectURL(file));
      
      setImages([...images, ...fileArray]);
      setImageURLs([...imageURLs, ...newImageURLs]);
    }
  };
  
  const removeImage = (index: number) => {
    // Revoke the object URL to avoid memory leaks
    URL.revokeObjectURL(imageURLs[index]);
    
    const newImages = [...images];
    const newImageURLs = [...imageURLs];
    
    newImages.splice(index, 1);
    newImageURLs.splice(index, 1);
    
    setImages(newImages);
    setImageURLs(newImageURLs);
  };
  
  return (
    <div className="space-y-6">
      <div className="text-center p-8 border-2 border-dashed rounded-md">
        <div className="mx-auto w-12 h-12 bg-muted/50 flex items-center justify-center rounded-full mb-4">
          <Upload className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium">Upload Car Photos</h3>
        <p className="text-sm text-muted-foreground mt-1 mb-4">
          Drag and drop your images here or click to browse
        </p>
        <Input
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageUpload}
          className="hidden"
          id="car-images"
        />
        <Button
          type="button"
          onClick={() => document.getElementById("car-images")?.click()}
        >
          Select Images
        </Button>
        <p className="text-xs text-muted-foreground mt-4">
          You can upload up to 6 images. PNG, JPG formats accepted.
        </p>
      </div>
      
      {imageURLs.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-3">
            {imageURLs.length} {imageURLs.length === 1 ? 'image' : 'images'} selected
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {imageURLs.map((url, index) => (
              <div key={index} className="relative">
                <img
                  src={url}
                  alt={`Car Image ${index + 1}`}
                  className="w-full h-32 object-cover rounded-md"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6"
                  onClick={() => removeImage(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {imageURLs.length < 6 && (
              <button
                type="button"
                className="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-md hover:border-primary/50 transition-colors"
                onClick={() => document.getElementById("car-images")?.click()}
              >
                <Plus className="h-6 w-6 text-muted-foreground mb-1" />
                <span className="text-sm text-muted-foreground">Add More</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
