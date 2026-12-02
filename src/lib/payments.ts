import { PAYMENT_CHANNEL_LABELS, type PaymentChannel } from "./constants";

export type PaymentAccount = {
  number: string;
  name: string;
};

export type PaymentAccounts = Record<Exclude<PaymentChannel, "COD">, PaymentAccount>;

const PLACEHOLDERS: PaymentAccounts = {
  INSTAPAY: { number: "01000000000", name: "Veclous" },
  VODAFONE_CASH: { number: "01000000000", name: "Veclous" },
  ETISALAT_CASH: { number: "01100000000", name: "Veclous" }
};

export function getPaymentAccounts(): PaymentAccounts {
  const name = process.env.PAYMENT_ACCOUNT_NAME?.trim() || "Veclous";
  return {
    INSTAPAY: {
      name,
      number: process.env.PAYMENT_INSTAPAY_NUMBER?.trim() || PLACEHOLDERS.INSTAPAY.number
    },
    VODAFONE_CASH: {
      name,
      number:
        process.env.PAYMENT_VODAFONE_CASH_NUMBER?.trim() || PLACEHOLDERS.VODAFONE_CASH.number
    },
    ETISALAT_CASH: {
      name,
      number:
        process.env.PAYMENT_ETISALAT_CASH_NUMBER?.trim() || PLACEHOLDERS.ETISALAT_CASH.number
    }
  };
}

export function paymentChannelLabel(channel: string): string {
  return PAYMENT_CHANNEL_LABELS[channel as PaymentChannel] ?? channel;
}
