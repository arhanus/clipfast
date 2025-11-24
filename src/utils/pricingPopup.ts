import { usePricingDialog } from "../lib/store"
import { toast } from "sonner"

/**
 * Shows pricing dialog when user has insufficient credits
 * @param userCredits - Current user credits
 * @param requiredCredits - Required credits for the action
 * @returns boolean - true if user has enough credits, false otherwise
 */
export function checkCreditsAndShowPricing(userCredits: number | undefined, requiredCredits: number): boolean {
    if (!userCredits || userCredits < requiredCredits) {
      toast.error("Insufficient credits! Please upgrade your plan.");
      usePricingDialog.getState().openPricingDialog();
      return false;
    }
    return true;
  }