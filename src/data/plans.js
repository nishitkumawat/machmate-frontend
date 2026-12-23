const planCatalog = [
  {
    id: "basic",
    name: "Basic",
    features: [
      "10 quotation uploads per month",
      "Buyer contact details hidden",
      "Other makers’ quotations hidden",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    recommended: true,
    features: [
      "100 quotation uploads per month",
      "View buyer contact details",
      "Other makers’ quotations hidden",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    features: [
      "9,999 quotation uploads per month",
      "View buyer contact details",
      "View other makers’ quotations",
    ],
  },
];
const billingPeriods = [
  { id: "1_month", label: "1 Month", months: 1 },
  { id: "3_months", label: "3 Months", months: 3 },
  { id: "6_months", label: "6 Months", months: 6 },
  { id: "12_months", label: "12 Months", months: 12 },
];
const planPrices = {
  basic: {
    "1_month": 49900,
    "3_months": 142000,
    "6_months": 264000,
    "12_months": 479000,
  },
  pro: {
    "1_month": 149900,
    "3_months": 427000,
    "6_months": 790000,
    "12_months": 1439000,
  },
  premium: {
    "1_month": 349900,
    "3_months": 995000,
    "6_months": 1848000,
    "12_months": 3359000,
  },
};

export { planCatalog, billingPeriods, planPrices };
