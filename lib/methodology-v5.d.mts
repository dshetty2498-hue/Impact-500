export const V5_RUBRIC: Readonly<{
  version: string;
  unverified: number;
  ethicsWeights: Record<string, number>;
  selfReportedCap: number;
  policyOnlyCap: number;
  deductions: Record<string, number>;
  recency: Record<string, number>;
  philanthropyWeights: Record<string, number>;
  givingRevenueFullCredit: number;
  givingPretaxProfitFullCredit: number;
  communityChannels: string[];
}>;
