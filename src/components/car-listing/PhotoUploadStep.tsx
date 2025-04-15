
import React, { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X, Plus, ImageIcon } from "lucide-react";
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
  
  // Handle drag and drop functionality
  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add("border-primary");
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("border-primary");
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("border-primary");
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  }, []);
  
  const handleFiles = (fileArray: File[]) => {
    // Filter for only image files
    const imageFiles = fileArray.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      toast({
        title: "Invalid files",
        description: "Please upload image files only (PNG, JPG, etc.)",
        variant: "destructive",
      });
      return;
    }
    
    if (images.length + imageFiles.length > 6) {
      toast({
        title: "Too many images",
        description: "You can upload a maximum of 6 images",
        variant: "destructive",
      });
      return;
    }
    
    // Create object URLs for preview
    const newImageURLs = imageFiles.map(file => URL.createObjectURL(file));
    
    setImages(prevImages => [...prevImages, ...imageFiles]);
    setImageURLs(prevURLs => [...prevURLs, ...newImageURLs]);
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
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
      <div 
        className="text-center p-8 border-2 border-dashed rounded-md transition-colors"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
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
      
      {imageURLs.length > 0 ? (
        <div>
          <h3 className="text-sm font-medium mb-3">
            {imageURLs.length} {imageURLs.length === 1 ? 'image' : 'images'} selected
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {imageURLs.map((url, index) => (
              <div key={index} className="relative group">
                <div className="aspect-video w-full h-32 rounded-md overflow-hidden bg-muted">
                  <img
                    src={url}
                    alt={`Car Image ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6 opacity-70 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeImage(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {imageURLs.length < 6 && (
              <button
                type="button"
                className="flex flex-col items-center justify-center aspect-video h-32 border-2 border-dashed rounded-md hover:border-primary/50 transition-colors"
                onClick={() => document.getElementById("car-images")?.click()}
              >
                <Plus className="h-6 w-6 text-muted-foreground mb-1" />
                <span className="text-sm text-muted-foreground">Add More</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-muted/20 rounded-lg p-6 flex flex-col items-center text-center">
          <ImageIcon className="h-10 w-10 text-muted-foreground mb-2" />
          <h3 className="text-lg font-medium">No Images Selected</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Cars with good quality photos are 2x more likely to get booked
          </p>
          <Button 
            variant="secondary"
            onClick={() => document.getElementById("car-images")?.click()}
          >
            Select Images
          </Button>
        </div>
      )}
      
      <div className="bg-muted/30 p-4 rounded-md text-sm">
        <h4 className="font-medium mb-2">Photo Tips</h4>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>Include photos of the exterior from all angles</li>
          <li>Show the interior including driver's seat and passenger areas</li>
          <li>Ensure photos are clear and well-lit</li>
          <li>Remove personal belongings before taking photos</li>
        </ul>
      </div>
    </div>
  );
};
