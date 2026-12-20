const validateEnv = (): void => {
  const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET",
    "FRONTEND_URL",
  ];

  const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]?.trim()
  );

  if (missingVariables.length > 0) {
    console.error(
      `Missing environment variables: ${missingVariables.join(", ")}`
    );

    process.exit(1);
  }

  // Validate JWT secret strength
  if (process.env.JWT_SECRET!.length < 32) {
    console.error("JWT_SECRET must contain at least 32 characters.");
    process.exit(1);
  }

  // Validate frontend URL
  try {
    new URL(process.env.FRONTEND_URL!);
  } catch {
    console.error("FRONTEND_URL must be a valid URL.");
    process.exit(1);
  }
};

export default validateEnv;