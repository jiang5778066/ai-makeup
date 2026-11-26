import { PlatformPricingPage } from "@/components/platform-pricing-page";
import { billingAvailable, billingMetadata, generationPackSelected } from "@/lib/platform-billing-page";
export const dynamic = "force-dynamic";
export const metadata = billingMetadata("en");
export default function PricingPage() { return <PlatformPricingPage locale="en" available={billingAvailable()} generation={generationPackSelected()}/>; }
