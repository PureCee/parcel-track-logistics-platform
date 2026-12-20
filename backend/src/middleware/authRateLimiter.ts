import { rateLimit } from "express-rate-limit";

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    message:
      "Too many authentication attempts. Please try again after 15 minutes.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
});

export default authRateLimiter;









// import { rateLimit } from "express-rate-limit";

// const authRateLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 10,
//   message: {
//     success: false,
//     message: "Too many authentication attempts. Please try again after 15 minutes.",
//   },
//   standardHeaders: "draft-8",
//   legacyHeaders: false,
// });

// export default authRateLimiter;