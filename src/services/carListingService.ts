
import { supabase } from "@/integrations/supabase/client";
import { CarListingFormValues } from "@/components/car-listing/CarDetailsStep";
import { v4 as uuidv4 } from "uuid";
import { Database } from "@/integrations/supabase/types";

export type CarWithImages = Database['public']['Tables']['cars']['Row'] & {
  car_images?: Database['public']['Tables']['car_images']['Row'][]
};

/**
 * Upload multiple images to Supabase storage
 */
export const uploadCarImages = async (
  carId: string,
  images: File[]
): Promise<string[]> => {
  // Check if car-images bucket exists, if not create it
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.find(bucket => bucket.name === 'car-images');
  
  if (!bucketExists) {
    try {
      await supabase.storage.createBucket('car-images', {
        public: true
      });
      console.log("Created car-images bucket");
    } catch (error) {
      console.error("Error creating car-images bucket:", error);
      // Continue anyway, as this might be a permissions issue
    }
  }
  
  const uploadPromises = images.map(async (image) => {
    const fileExt = image.name.split('.').pop();
    const fileName = `${carId}/${uuidv4()}.${fileExt}`;
    
    const { error: uploadError, data } = await supabase.storage
      .from('car-images')
      .upload(fileName, image);
      
    if (uploadError) {
      console.error('Error uploading image:', uploadError);
      throw new Error(`Error uploading image: ${uploadError.message}`);
    }
    
    const { data: publicUrl } = supabase.storage
      .from('car-images')
      .getPublicUrl(fileName);
      
    return publicUrl.publicUrl;
  });
  
  return Promise.all(uploadPromises);
};

/**
 * Save image URLs to the car_images table
 */
export const saveCarImages = async (
  carId: string, 
  imageUrls: string[]
): Promise<void> => {
  const imagesToInsert = imageUrls.map(url => ({
    car_id: carId,
    image_url: url
  }));
  
  const { error } = await supabase
    .from('car_images')
    .insert(imagesToInsert);
    
  if (error) {
    console.error('Error saving car images:', error);
    throw new Error(`Error saving car images: ${error.message}`);
  }
};

/**
 * Save a new car listing
 */
export const saveCarListing = async (
  formValues: CarListingFormValues,
  images: File[]
): Promise<string> => {
  // Get the current session directly from the supabase client
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.user) {
    throw new Error("You must be logged in to create a car listing");
  }
  
  // 1. Create the car record with available set to null (pending approval)
  const carData = {
    make: formValues.make,
    model: formValues.model,
    year: parseInt(formValues.year),
    price_per_day: parseInt(formValues.price),
    location: formValues.location,
    seats: formValues.seats,
    fuel: formValues.fuel,
    transmission: formValues.transmission,
    description: formValues.description,
    monthly_discount_enabled: formValues.monthlyDiscountEnabled || false,
    monthly_discount_percentage: formValues.monthlyDiscountEnabled 
      ? parseInt(formValues.monthlyDiscountPercentage || "0") 
      : null,
    owner_id: session.user.id,
    available: null // Set to null for pending approval instead of default true
  };
  
  const { data: carRecord, error: carError } = await supabase
    .from('cars')
    .insert(carData)
    .select()
    .single();
    
  if (carError || !carRecord) {
    console.error('Error creating car listing:', carError);
    throw new Error(`Error creating car listing: ${carError?.message || 'Unknown error'}`);
  }
  
  try {
    // 2. Update user profile to mark them as a car owner
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ user_type: 'owner' })
      .eq('id', session.user.id);
      
    if (profileError) {
      console.error('Error updating user profile:', profileError);
      // Continue anyway, as this is not critical
    }
    
    // 3. Upload images
    const imageUrls = await uploadCarImages(carRecord.id, images);
    
    // 4. Save image references
    await saveCarImages(carRecord.id, imageUrls);
    
    // 5. Set the first image as the car's main image
    if (imageUrls.length > 0) {
      const { error: updateError } = await supabase
        .from('cars')
        .update({ image_url: imageUrls[0] })
        .eq('id', carRecord.id);
        
      if (updateError) {
        console.error('Error updating main image:', updateError);
      }
    }
    
    return carRecord.id;
  } catch (error: any) {
    console.error('Error in image processing:', error);
    throw new Error(`Error processing images: ${error.message}`);
  }
};
