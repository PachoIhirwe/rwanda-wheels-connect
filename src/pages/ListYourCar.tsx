
import Layout from "@/components/layout/Layout";
import { useAuth } from "@/providers/AuthProvider";
import { useOwnerAgreement } from "@/hooks/useOwnerAgreement";
import { AuthCheck } from "@/components/car-listing/AuthCheck";
import { CarListingForm } from "@/components/car-listing/CarListingForm";
import { useCarListingForm } from "@/hooks/useCarListingForm";

const ListYourCar = () => {
  const { user } = useAuth();
  
  // Show owner agreement
  useOwnerAgreement();
  
  // Use our custom form hook
  const {
    form,
    images,
    imageURLs,
    isSubmitting,
    monthlyDiscountEnabled,
    watchPrice,
    watchDiscountPercentage,
    setImages,
    setImageURLs,
    handleMonthlyDiscountToggle,
    calculateMonthlyPrice,
    onSubmit,
  } = useCarListingForm();
  
  return (
    <Layout>
      <div className="container py-12">
        <AuthCheck user={user}>
          <CarListingForm
            form={form}
            images={images}
            imageURLs={imageURLs}
            isSubmitting={isSubmitting}
            monthlyDiscountEnabled={monthlyDiscountEnabled}
            watchPrice={watchPrice}
            watchDiscountPercentage={watchDiscountPercentage}
            setImages={setImages}
            setImageURLs={setImageURLs}
            handleMonthlyDiscountToggle={handleMonthlyDiscountToggle}
            calculateMonthlyPrice={calculateMonthlyPrice}
            onSubmit={onSubmit}
          />
        </AuthCheck>
      </div>
    </Layout>
  );
};

export default ListYourCar;
