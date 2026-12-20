import crypto from "crypto";

const generateTrackingNumber = (): string => {
  const year = new Date().getFullYear();

  const uniqueCode = crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase();

  return `PTR-${year}-${uniqueCode}`;
};

export default generateTrackingNumber;