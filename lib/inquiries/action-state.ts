export type InquiryActionState = {
  message: string;
  success: boolean;
};

export const initialInquiryActionState: InquiryActionState = {
  message: "",
  success: false,
};
