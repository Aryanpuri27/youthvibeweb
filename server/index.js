// YouthVibe 2026 - Secure Backend Server
// Express.js with Prisma, S3, Email, and comprehensive security

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import multer from "multer";
import { body, param, query, validationResult } from "express-validator";
import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import crypto from "crypto";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// ============================================
// CONFIGURATION & INITIALIZATION
// ============================================

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
});

// Retry wrapper for Prisma operations (handles Neon connection resets)
async function withRetry(operation, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const isConnectionError =
        error.code === "P1017" || // Server closed connection
        error.code === "P1001" || // Can't reach database
        error.code === "P1002" || // Timed out
        error.message?.includes("connection") ||
        error.message?.includes("Connection");

      if (isConnectionError && attempt < maxRetries) {
        console.log(
          `Database connection error, retrying (${attempt}/${maxRetries})...`,
        );
        // Reconnect Prisma
        await prisma.$disconnect();
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
        await prisma.$connect();
      } else {
        throw error;
      }
    }
  }
}

// Graceful shutdown
process.on("beforeExit", async () => {
  await prisma.$disconnect();
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

const app = express();

// Configure multer for memory storage (files stored in buffer)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Allowed: jpeg, png, webp, pdf"), false);
    }
  },
});

// AWS S3 Client with proper configuration
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Email Transporter
const emailTransporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet - Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", process.env.APP_URL || "http://localhost:5173"],
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// CORS - Allow frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  process.env.APP_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    exposedHeaders: ["X-Total-Count"],
    maxAge: 86400,
  }),
);

// Prevent HTTP Parameter Pollution
app.use(hpp());

// Body parser with size limits
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// Trust proxy for rate limiting behind reverse proxy
app.set("trust proxy", 1);

// Rate limiting - General API
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: "Too many requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting - Auth endpoints (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    error: "Too many authentication attempts, please try again later",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting - OTP endpoints (very strict)
const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { error: "Too many OTP requests, please try again in an hour" },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/", generalLimiter);
app.use("/api/auth/send-otp", otpLimiter);
app.use("/api/auth/verify-otp", authLimiter);
app.use("/api/admin/login", authLimiter);

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Secure OTP generation
function generateSecureOTP(length = 6) {
  const buffer = crypto.randomBytes(4);
  const num = buffer.readUInt32BE(0) % Math.pow(10, length);
  return num.toString().padStart(length, "0");
}

// Generate registration code
function generateRegistrationCode(category) {
  const prefixes = {
    music: "MUS",
    dance: "DNC",
    technical: "TEC",
    arts: "ART",
    fashion: "FSN",
    gaming: "GMG",
    drama: "DRM",
    sports: "SPT",
  };
  const prefix = prefixes[category?.toLowerCase()] || "REG";
  const year = new Date().getFullYear().toString().slice(-2);
  const random = (crypto.randomBytes(2).readUInt16BE(0) % 9000) + 1000;
  return `${prefix}-${year}-${random}`;
}

// Hash password with bcrypt
async function hashPassword(password) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

// Generate JWT token
function generateToken(
  payload,
  expiresIn = process.env.JWT_EXPIRES_IN || "7d",
) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
}

// Verify JWT token
function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Sanitize input - remove potential XSS
function sanitizeInput(input) {
  if (typeof input !== "string") return input;
  return input
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim();
}

// Deep sanitize object
function sanitizeObject(obj) {
  if (typeof obj !== "object" || obj === null) return sanitizeInput(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeObject);
  const sanitized = {};
  for (const key of Object.keys(obj)) {
    sanitized[sanitizeInput(key)] = sanitizeObject(obj[key]);
  }
  return sanitized;
}

// Validation error handler
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

// ============================================
// AUTH MIDDLEWARE
// ============================================

// User authentication
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  req.user = decoded;
  next();
};

// Admin authentication
const adminMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyToken(token);

  if (!decoded || decoded.type !== "admin") {
    return res.status(401).json({ error: "Invalid admin token" });
  }

  // Verify admin still exists and is active
  const admin = await prisma.admin.findUnique({
    where: { id: decoded.id },
  });

  if (!admin || !admin.isActive) {
    return res.status(403).json({ error: "Admin account disabled" });
  }

  req.user = decoded;
  req.admin = admin;
  next();
};

// Super admin only
const superAdminMiddleware = async (req, res, next) => {
  await adminMiddleware(req, res, () => {
    if (req.admin.role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Super admin access required" });
    }
    next();
  });
};

// ============================================
// VALIDATION SCHEMAS
// ============================================

const emailValidation = body("email")
  .isEmail()
  .normalizeEmail()
  .withMessage("Valid email required");

const otpValidation = body("otp")
  .isLength({ min: 6, max: 6 })
  .isNumeric()
  .withMessage("Valid 6-digit OTP required");

const registrationValidation = [
  body("teamName")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Team name must be 2-100 characters"),
  body("leaderName")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Leader name must be 2-100 characters"),
  body("leaderEmail")
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email required"),
  body("leaderPhone")
    .matches(/^\+?[\d\s-]{10,15}$/)
    .withMessage("Valid phone number required"),
  body("leaderWhatsapp")
    .matches(/^\+?[\d\s-]{10,15}$/)
    .withMessage("Valid WhatsApp number required"),
  body("collegeName")
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage("College name must be 2-200 characters"),
  body("competition")
    .isIn([
      "music",
      "dance",
      "technical",
      "arts",
      "fashion",
      "gaming",
      "drama",
      "sports",
    ])
    .withMessage("Invalid competition category"),
  body("gender")
    .isIn(["male", "female", "other"])
    .withMessage("Invalid gender"),
];

const memberValidation = [
  body("members")
    .isArray({ min: 2, max: 40 })
    .withMessage("Team must have 2-40 members"),
  body("members.*.name")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Member name must be 2-100 characters"),
  body("members.*.email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid member email required"),
  body("members.*.phone")
    .matches(/^\+?[\d\s-]{10,15}$/)
    .withMessage("Valid member phone required"),
  body("members.*.whatsapp")
    .matches(/^\+?[\d\s-]{10,15}$/)
    .withMessage("Valid member WhatsApp required"),
];

// ============================================
// AUTH ROUTES
// ============================================

// Send OTP
app.post(
  "/api/auth/send-otp",
  [emailValidation],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email } = req.body;
      const sanitizedEmail = sanitizeInput(email.toLowerCase());

      // Delete old unverified OTPs for this email
      await prisma.otpVerification.deleteMany({
        where: {
          email: sanitizedEmail,
          verified: false,
        },
      });

      // Generate secure OTP
      const otp = generateSecureOTP(6);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Hash OTP before storing (extra security)
      const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

      await prisma.otpVerification.create({
        data: {
          id: uuidv4(),
          email: sanitizedEmail,
          otp: hashedOtp,
          expiresAt,
        },
      });

      // Send email
      await emailTransporter.sendMail({
        from: `"YouthVibe 2026" <${process.env.GMAIL_USER}>`,
        to: sanitizedEmail,
        subject: "YouthVibe 2026 - Verification Code",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #fff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #e3a458; margin: 0; font-size: 28px;">YouthVibe 2026</h1>
              <p style="color: #888; margin: 10px 0 0;">LPU's Global Open Fest</p>
            </div>
            <div style="background: linear-gradient(135deg, #e3a458 0%, #b8763a 100%); padding: 30px; border-radius: 12px; text-align: center; margin: 20px 0;">
              <p style="margin: 0 0 10px; color: rgba(255,255,255,0.9); font-size: 14px;">Your Verification Code</p>
              <h2 style="font-size: 42px; letter-spacing: 8px; margin: 0; color: #fff; font-weight: bold;">${otp}</h2>
            </div>
            <p style="color: #888; font-size: 14px; text-align: center;">This code expires in 10 minutes.</p>
            <hr style="border: none; border-top: 1px solid #333; margin: 30px 0;">
            <p style="color: #666; font-size: 12px; text-align: center;">If you didn't request this code, please ignore this email.</p>
          </div>
        `,
      });

      res.json({ success: true, message: "OTP sent successfully" });
    } catch (error) {
      console.error("Send OTP error:", error);
      res.status(500).json({ error: "Failed to send OTP" });
    }
  },
);

// Verify OTP
app.post(
  "/api/auth/verify-otp",
  [emailValidation, otpValidation],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, otp } = req.body;
      const sanitizedEmail = sanitizeInput(email.toLowerCase());
      const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

      const verification = await prisma.otpVerification.findFirst({
        where: {
          email: sanitizedEmail,
          otp: hashedOtp,
          expiresAt: { gt: new Date() },
          verified: false,
        },
        orderBy: { createdAt: "desc" },
      });

      if (!verification) {
        return res.status(400).json({ error: "Invalid or expired OTP" });
      }

      // Mark as verified
      await prisma.otpVerification.update({
        where: { id: verification.id },
        data: { verified: true },
      });

      // Generate token
      const token = generateToken({ email: sanitizedEmail, type: "user" });

      // Check for existing registrations
      const existingTeams = await prisma.team.findMany({
        where: { leaderEmail: sanitizedEmail },
        select: {
          id: true,
          teamName: true,
          competition: true,
          status: true,
          registrationCode: true,
        },
      });

      res.json({
        success: true,
        token,
        email: sanitizedEmail,
        registrations: existingTeams,
      });
    } catch (error) {
      console.error("Verify OTP error:", error);
      res.status(500).json({ error: "Failed to verify OTP" });
    }
  },
);

// ============================================
// MANAGER ROUTES (Password-based auth)
// ============================================

// Manager Registration
app.post(
  "/api/manager/register",
  [
    body("name")
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be 2-100 characters"),
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
    body("phone")
      .matches(/^\+?[\d\s-]{10,15}$/)
      .withMessage("Valid phone number required"),
    body("whatsapp")
      .optional()
      .matches(/^\+?[\d\s-]{10,15}$/)
      .withMessage("Valid WhatsApp number"),
    body("collegeName")
      .trim()
      .isLength({ min: 2, max: 200 })
      .withMessage("College name must be 2-200 characters"),
    body("gender")
      .isIn(["male", "female", "other"])
      .withMessage("Invalid gender"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const data = sanitizeObject(req.body);
      const sanitizedEmail = data.email.toLowerCase();

      // Check if email already exists
      const existingManager = await prisma.manager.findUnique({
        where: { email: sanitizedEmail },
      });

      if (existingManager) {
        return res
          .status(400)
          .json({ error: "Email already registered. Please login instead." });
      }

      // Hash password
      const hashedPassword = await hashPassword(data.password);

      // Create manager
      const manager = await prisma.manager.create({
        data: {
          id: uuidv4(),
          email: sanitizedEmail,
          password: hashedPassword,
          name: data.name,
          phone: data.phone,
          whatsapp: data.whatsapp || data.phone,
          collegeName: data.collegeName,
          gender: data.gender,
        },
      });

      // Generate token
      const token = generateToken({
        id: manager.id,
        email: manager.email,
        type: "manager",
      });

      // Send welcome email
      await emailTransporter.sendMail({
        from: `"YouthVibe 2026" <${process.env.GMAIL_USER}>`,
        to: sanitizedEmail,
        subject: "Welcome to YouthVibe 2026! 🎉",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #fff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #e3a458; margin: 0; font-size: 28px;">Welcome to YouthVibe 2026!</h1>
              <p style="color: #888; margin: 10px 0 0;">LPU's Global Open Fest</p>
            </div>
            <p>Dear ${data.name},</p>
            <p>Your manager account has been created successfully! You can now create and manage multiple teams for different competitions.</p>
            <div style="background: #252525; padding: 20px; border-radius: 12px; margin: 20px 0;">
              <p><strong style="color: #e3a458;">Email:</strong> ${sanitizedEmail}</p>
              <p><strong style="color: #e3a458;">College:</strong> ${data.collegeName}</p>
            </div>
            <p style="color: #4ade80;">Login to your dashboard to start registering your teams!</p>
            <p style="color: #888; margin-top: 20px;">Best of luck!</p>
          </div>
        `,
      });

      res.json({
        success: true,
        token,
        manager: {
          id: manager.id,
          email: manager.email,
          name: manager.name,
          collegeName: manager.collegeName,
        },
      });
    } catch (error) {
      console.error("Manager registration error:", error);
      res.status(500).json({ error: "Failed to create account" });
    }
  },
);

// Manager Login
app.post(
  "/api/manager/login",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email required"),
    body("password").isLength({ min: 1 }).withMessage("Password required"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const sanitizedEmail = email.toLowerCase();

      const manager = await withRetry(() =>
        prisma.manager.findUnique({
          where: { email: sanitizedEmail },
        }),
      );

      if (!manager) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      if (!manager.isActive) {
        return res
          .status(403)
          .json({ error: "Account disabled. Please contact support." });
      }

      const validPassword = await bcrypt.compare(password, manager.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = generateToken({
        id: manager.id,
        email: manager.email,
        type: "manager",
      });

      res.json({
        success: true,
        token,
        manager: {
          id: manager.id,
          email: manager.email,
          name: manager.name,
          collegeName: manager.collegeName,
          phone: manager.phone,
        },
      });
    } catch (error) {
      console.error("Manager login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  },
);

// Manager authentication middleware
const managerMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyToken(token);

  if (!decoded || decoded.type !== "manager") {
    return res.status(401).json({ error: "Invalid manager token" });
  }

  // Verify manager still exists and is active
  const manager = await withRetry(() =>
    prisma.manager.findUnique({
      where: { id: decoded.id },
    }),
  );

  if (!manager || !manager.isActive) {
    return res.status(403).json({ error: "Account disabled" });
  }

  req.user = decoded;
  req.manager = manager;
  next();
};

// Get manager profile
app.get("/api/manager/profile", managerMiddleware, async (req, res) => {
  try {
    const manager = await withRetry(() =>
      prisma.manager.findUnique({
        where: { id: req.manager.id },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          whatsapp: true,
          collegeName: true,
          gender: true,
          idCardUrl: true,
          bonafideUrl: true,
          createdAt: true,
        },
      }),
    );

    res.json({ manager });
  } catch (error) {
    console.error("Get manager profile error:", error);
    res.status(500).json({ error: "Failed to get profile" });
  }
});

// Update manager profile
app.put(
  "/api/manager/profile",
  managerMiddleware,
  [
    body("name").optional().trim().isLength({ min: 2, max: 100 }),
    body("phone")
      .optional()
      .matches(/^\+?[\d\s-]{10,15}$/),
    body("whatsapp")
      .optional()
      .matches(/^\+?[\d\s-]{10,15}$/),
    body("collegeName").optional().trim().isLength({ min: 2, max: 200 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const data = sanitizeObject(req.body);
      const allowedFields = ["name", "phone", "whatsapp", "collegeName"];
      const updateData = {};

      for (const field of allowedFields) {
        if (data[field] !== undefined) {
          updateData[field] = data[field];
        }
      }

      const manager = await prisma.manager.update({
        where: { id: req.manager.id },
        data: updateData,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          whatsapp: true,
          collegeName: true,
        },
      });

      res.json({ success: true, manager });
    } catch (error) {
      console.error("Update manager profile error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  },
);

// ============================================
// TEAM MANAGEMENT ROUTES (Manager)
// ============================================

// Get all teams for manager
app.get("/api/manager/teams", managerMiddleware, async (req, res) => {
  try {
    const teams = await withRetry(() =>
      prisma.team.findMany({
        where: { managerId: req.manager.id },
        include: {
          members: true,
          competitions: true,
          _count: { select: { members: true, competitions: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    );

    // Calculate total costs per team
    const teamsWithCosts = teams.map((team) => {
      const competitionFees = team.competitions.reduce(
        (sum, comp) => sum + comp.amount,
        0,
      );
      const pendingAmount = team.competitions
        .filter((c) => c.paymentStatus === "PENDING")
        .reduce((sum, c) => sum + c.amount, 0);
      const paidAmount = team.competitions
        .filter((c) => c.paymentStatus === "SUCCESS")
        .reduce((sum, c) => sum + c.amount, 0);

      return {
        ...team,
        totalFees: competitionFees,
        pendingAmount,
        paidAmount,
      };
    });

    res.json({ teams: teamsWithCosts });
  } catch (error) {
    console.error("Get manager teams error:", error);
    res.status(500).json({ error: "Failed to get teams" });
  }
});

// Create a new team
app.post(
  "/api/manager/teams",
  managerMiddleware,
  [
    body("teamName")
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Team name must be 2-100 characters"),
    body("competitions")
      .isArray({ min: 1 })
      .withMessage("At least one competition must be selected"),
    body("competitions.*").isIn([
      "music",
      "dance",
      "technical",
      "arts",
      "fashion",
      "gaming",
      "drama",
      "sports",
    ]),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const data = sanitizeObject(req.body);
      const managerId = req.manager.id;

      console.log(
        "Creating team for manager:",
        managerId,
        "Team name:",
        data.teamName,
      );

      // Check for duplicate team name for this manager
      const existing = await prisma.team.findFirst({
        where: {
          managerId: managerId,
          teamName: data.teamName,
        },
      });

      if (existing) {
        console.log("Duplicate team found:", existing.id);
        return res.status(400).json({
          error: "You already have a team with this name",
          message: "You already have a team with this name",
        });
      }

      // Competition pricing
      const competitionPrices = {
        music: 500,
        dance: 750,
        technical: 400,
        arts: 300,
        fashion: 1000,
        gaming: 250,
        drama: 600,
        sports: 350,
      };

      // Create team with competitions
      const team = await prisma.team.create({
        data: {
          id: uuidv4(),
          managerId: managerId,
          teamName: data.teamName,
          status: "DRAFT",
          competitions: {
            create: data.competitions.map((comp) => ({
              id: uuidv4(),
              competition: comp,
              amount: competitionPrices[comp] || 500,
              paymentStatus: "PENDING",
            })),
          },
        },
        include: {
          competitions: true,
        },
      });

      console.log("Team created successfully:", team.id);
      res.json({ success: true, team });
    } catch (error) {
      console.error("Create team error:", error);
      // Check for Prisma unique constraint error
      if (error.code === "P2002") {
        return res.status(400).json({
          error: "A team with this name already exists",
          message: "A team with this name already exists",
        });
      }
      res
        .status(500)
        .json({ error: "Failed to create team", message: error.message });
    }
  },
);

// Get single team
app.get(
  "/api/manager/teams/:teamId",
  managerMiddleware,
  [param("teamId").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const team = await prisma.team.findUnique({
        where: { id: req.params.teamId },
        include: {
          members: {
            include: {
              teamCompetition: {
                select: { id: true, competition: true }
              }
            }
          },
          competitions: {
            include: {
              members: {
                select: { id: true, name: true, email: true, isTeamLeader: true }
              }
            }
          },
        },
      });

      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }

      if (team.managerId !== req.manager.id) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Map members to include competitionId (the competition slug) for frontend
      const mappedTeam = {
        ...team,
        members: team.members.map(m => ({
          ...m,
          competitionId: m.teamCompetition?.competition || null,
        })),
      };

      res.json({ team: mappedTeam });
    } catch (error) {
      console.error("Get team error:", error);
      res.status(500).json({ error: "Failed to get team" });
    }
  },
);

// Update team
app.put(
  "/api/manager/teams/:teamId",
  managerMiddleware,
  [
    param("teamId").isUUID(),
    body("teamName").optional().trim().isLength({ min: 2, max: 100 }),
    body("teamLogoUrl").optional({ nullable: true, checkFalsy: true }).isURL(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { teamId } = req.params;
      const data = sanitizeObject(req.body);

      const team = await prisma.team.findUnique({ where: { id: teamId } });

      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (team.managerId !== req.manager.id) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (team.status === "PAID") {
        return res.status(400).json({ error: "Cannot modify paid team" });
      }

      const updateData = {
        updatedAt: new Date(),
      };

      if (data.teamName) {
        updateData.teamName = data.teamName;
      }
      if (data.teamLogoUrl !== undefined) {
        updateData.teamLogoUrl = data.teamLogoUrl || null;
      }

      const updated = await prisma.team.update({
        where: { id: teamId },
        data: updateData,
        include: { competitions: true, members: true },
      });

      res.json({ success: true, team: updated });
    } catch (error) {
      console.error("Update team error:", error);
      res.status(500).json({ error: "Failed to update team" });
    }
  },
);

// Add competitions to team
app.post(
  "/api/manager/teams/:teamId/competitions",
  managerMiddleware,
  [
    param("teamId").isUUID(),
    body("competitions").isArray({ min: 1 }),
    body("competitions.*").isIn([
      "music",
      "dance",
      "technical",
      "arts",
      "fashion",
      "gaming",
      "drama",
      "sports",
    ]),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { teamId } = req.params;
      const { competitions } = req.body;

      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: { competitions: true },
      });

      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (team.managerId !== req.manager.id) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Check for existing competitions
      const existingComps = team.competitions.map((c) => c.competition);
      const newComps = competitions.filter((c) => !existingComps.includes(c));

      if (newComps.length === 0) {
        return res
          .status(400)
          .json({ error: "All competitions already registered" });
      }

      const competitionPrices = {
        music: 500,
        dance: 750,
        technical: 400,
        arts: 300,
        fashion: 1000,
        gaming: 250,
        drama: 600,
        sports: 350,
      };

      await prisma.teamCompetition.createMany({
        data: newComps.map((comp) => ({
          id: uuidv4(),
          teamId,
          competition: comp,
          amount: competitionPrices[comp] || 500,
          paymentStatus: "PENDING",
        })),
      });

      const updated = await prisma.team.findUnique({
        where: { id: teamId },
        include: { competitions: true },
      });

      res.json({ success: true, team: updated });
    } catch (error) {
      console.error("Add competitions error:", error);
      res.status(500).json({ error: "Failed to add competitions" });
    }
  },
);

// Remove competition from team
app.delete(
  "/api/manager/teams/:teamId/competitions/:competitionId",
  managerMiddleware,
  [param("teamId").isUUID(), param("competitionId").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { teamId, competitionId } = req.params;

      const team = await prisma.team.findUnique({ where: { id: teamId } });
      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (team.managerId !== req.manager.id) {
        return res.status(403).json({ error: "Access denied" });
      }

      const competition = await prisma.teamCompetition.findUnique({
        where: { id: competitionId },
      });
      if (!competition || competition.teamId !== teamId) {
        return res.status(404).json({ error: "Competition not found" });
      }
      if (competition.paymentStatus === "SUCCESS") {
        return res
          .status(400)
          .json({ error: "Cannot remove paid competition" });
      }

      await prisma.teamCompetition.delete({ where: { id: competitionId } });

      res.json({ success: true });
    } catch (error) {
      console.error("Remove competition error:", error);
      res.status(500).json({ error: "Failed to remove competition" });
    }
  },
);

// Add team members
app.post(
  "/api/manager/teams/:teamId/members",
  managerMiddleware,
  [
    param("teamId").isUUID(),
    body("members").isArray({ min: 1, max: 40 }),
    body("members.*.name").trim().isLength({ min: 2, max: 100 }),
    body("members.*.email").isEmail().normalizeEmail(),
    body("members.*.phone").matches(/^\+?[\d\s-]{10,15}$/),
    body("members.*.whatsapp").matches(/^\+?[\d\s-]{10,15}$/),
    body("members.*.gender")
      .optional({ nullable: true })
      .toLowerCase()
      .isIn(["male", "female", "other", ""]),
    body("members.*.role")
      .optional({ nullable: true })
      .trim()
      .isLength({ max: 100 }),
    body("members.*.isTeamLeader").optional({ nullable: true }).isBoolean(),
    body("members.*.idCardUrl")
      .optional({ nullable: true, checkFalsy: true })
      .isURL(),
    body("members.*.bonafideUrl")
      .optional({ nullable: true, checkFalsy: true })
      .isURL(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { teamId } = req.params;
      const { members } = req.body;

      const team = await prisma.team.findUnique({ where: { id: teamId } });
      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (team.managerId !== req.manager.id) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Check for duplicates within each competition
      const competitionMembers = {};
      
      for (const member of members) {
        const compId = member.competitionId || 'default';
        if (!competitionMembers[compId]) {
          competitionMembers[compId] = { emails: new Set(), phones: new Set(), leaderCount: 0, leader: null };
        }
        
        const email = member.email.toLowerCase();
        const phone = member.phone.replace(/\s/g, "");
        
        // Check duplicates within same competition
        if (competitionMembers[compId].emails.has(email)) {
          return res.status(400).json({ error: `Duplicate email in competition: ${email}` });
        }
        if (competitionMembers[compId].phones.has(phone)) {
          return res.status(400).json({ error: `Duplicate phone in competition: ${phone}` });
        }
        
        competitionMembers[compId].emails.add(email);
        competitionMembers[compId].phones.add(phone);

        if (member.isTeamLeader) {
          competitionMembers[compId].leaderCount++;
          competitionMembers[compId].leader = member;
        }
      }

      // Validate each competition has exactly one leader with documents
      for (const [compId, data] of Object.entries(competitionMembers)) {
        if (data.leaderCount === 0) {
          return res.status(400).json({ error: `Competition ${compId}: Please assign one leader` });
        }
        if (data.leaderCount > 1) {
          return res.status(400).json({ error: `Competition ${compId}: Only one leader can be assigned` });
        }
        if (!data.leader.idCardUrl || !data.leader.bonafideUrl) {
          return res.status(400).json({
            error: `Competition ${compId}: Leader must have ID card and bonafide certificate`,
          });
        }
      }

      // Delete existing and create new
      await prisma.teamMember.deleteMany({ where: { teamId } });

      // Get teamCompetition IDs for mapping
      const teamCompetitions = await prisma.teamCompetition.findMany({
        where: { teamId },
        select: { id: true, competition: true }
      });
      const competitionIdMap = {};
      teamCompetitions.forEach(tc => {
        competitionIdMap[tc.competition] = tc.id;
      });

      await prisma.teamMember.createMany({
        data: members.map((m) => ({
          id: uuidv4(),
          teamId,
          teamCompetitionId: m.competitionId ? competitionIdMap[m.competitionId] : null,
          name: sanitizeInput(m.name),
          email: sanitizeInput(m.email.toLowerCase()),
          phone: sanitizeInput(m.phone),
          whatsapp: sanitizeInput(m.whatsapp),
          gender: m.gender || "male",
          role: sanitizeInput(m.role || ""),
          isTeamLeader: m.isTeamLeader || false,
          idCardUrl: m.idCardUrl || null,
          bonafideUrl: m.bonafideUrl || null,
        })),
      });

      await prisma.team.update({
        where: { id: teamId },
        data: { updatedAt: new Date() },
      });

      const updated = await prisma.team.findUnique({
        where: { id: teamId },
        include: { members: true },
      });

      res.json({ success: true, team: updated });
    } catch (error) {
      console.error("Add team members error:", error);
      res.status(500).json({ error: "Failed to add team members" });
    }
  },
);

// Direct file upload for manager (ID card, bonafide) - bypasses CORS issues
app.post(
  "/api/manager/uploads/file",
  managerMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      const { teamId, fileType } = req.body;
      const managerId = req.manager.id;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      if (!teamId || !fileType) {
        return res
          .status(400)
          .json({ error: "teamId and fileType are required" });
      }

      // Validate fileType: allow id-card, bonafide, team-logo, or id-card-{compId}, bonafide-{compId}
      const validBaseTypes = ["id-card", "bonafide", "team-logo"];
      const isValidType = validBaseTypes.some(base => 
        fileType === base || fileType.startsWith(`${base}-`)
      );
      
      if (!isValidType) {
        return res.status(400).json({ error: "Invalid file type" });
      }

      // Verify team ownership
      const team = await prisma.team.findUnique({
        where: { id: teamId },
      });
      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (team.managerId !== managerId) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Generate file key
      const extension = file.originalname.split(".").pop().toLowerCase();
      const timestamp = Date.now();
      const key = `manager-uploads/${managerId}/${teamId}/${fileType}-${timestamp}.${extension}`;

      // Upload to S3
      const command = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ServerSideEncryption: "AES256",
        Metadata: {
          "team-id": teamId,
          "manager-id": managerId,
          "file-type": fileType,
        },
      });

      await s3Client.send(command);

      const publicUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

      console.log(
        "Uploaded file to S3:",
        fileType,
        "Team:",
        teamId,
        "URL:",
        publicUrl,
      );
      res.json({ success: true, key, publicUrl });
    } catch (error) {
      console.error("Upload file error:", error);
      res
        .status(500)
        .json({ error: "Failed to upload file: " + error.message });
    }
  },
);

// Submit team for payment
app.post(
  "/api/manager/teams/:teamId/submit",
  managerMiddleware,
  [param("teamId").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { teamId } = req.params;

      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: { members: true, competitions: true },
      });

      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (team.managerId !== req.manager.id) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (team.status !== "DRAFT") {
        return res.status(400).json({ error: "Team already submitted" });
      }

      // Validate requirements
      const errors = [];
      if (team.competitions.length === 0)
        errors.push("At least one competition required");
      if (team.members.length < 1)
        errors.push("At least 1 team member required");
      if (team.members.length > 40)
        errors.push("Maximum 40 team members allowed");

      if (errors.length > 0) {
        return res
          .status(400)
          .json({ error: "Validation failed", details: errors });
      }

      const registrationCode = generateRegistrationCode(
        team.competitions[0]?.competition || "REG",
      );

      const updated = await prisma.team.update({
        where: { id: teamId },
        data: {
          status: "SUBMITTED",
          registrationCode,
          submittedAt: new Date(),
        },
        include: { competitions: true, members: true },
      });

      // Send submission email
      const manager = await prisma.manager.findUnique({
        where: { id: req.manager.id },
      });
      const totalAmount = team.competitions.reduce(
        (sum, c) => sum + c.amount,
        0,
      );
      const competitionList = team.competitions
        .map((c) => c.competition.toUpperCase())
        .join(", ");

      await emailTransporter.sendMail({
        from: `"YouthVibe 2026" <${process.env.GMAIL_USER}>`,
        to: manager.email,
        subject: "YouthVibe 2026 - Team Submitted! 📝",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #fff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #e3a458; margin: 0;">📝 Team Submitted!</h1>
            </div>
            <p>Dear ${manager.name},</p>
            <p>Your team registration has been submitted! Complete the payment to confirm your spot.</p>
            <div style="background: #252525; padding: 20px; border-radius: 12px; margin: 20px 0;">
              <p><strong style="color: #e3a458;">Team:</strong> ${team.teamName}</p>
              <p><strong style="color: #e3a458;">Competitions:</strong> ${competitionList}</p>
              <p><strong style="color: #e3a458;">Registration Code:</strong> ${registrationCode}</p>
              <p><strong style="color: #e3a458;">Members:</strong> ${team.members.length}</p>
              <p><strong style="color: #e3a458;">Total Amount:</strong> ₹${totalAmount}</p>
              <p><strong style="color: #ffc107;">Status:</strong> ⏳ PENDING PAYMENT</p>
            </div>
            <p style="color: #888; margin-top: 20px;">Complete your payment to confirm your registration.</p>
          </div>
        `,
      });

      res.json({ success: true, team: updated, registrationCode });
    } catch (error) {
      console.error("Submit team error:", error);
      res.status(500).json({ error: "Failed to submit team" });
    }
  },
);

// Get payment summary for manager
app.get(
  "/api/manager/payments/summary",
  managerMiddleware,
  async (req, res) => {
    try {
      const teams = await prisma.team.findMany({
        where: { managerId: req.manager.id },
        include: { competitions: true },
      });

      let totalAmount = 0;
      let paidAmount = 0;
      let pendingAmount = 0;
      const competitionBreakdown = {};

      for (const team of teams) {
        for (const comp of team.competitions) {
          totalAmount += comp.amount;
          if (comp.paymentStatus === "SUCCESS") {
            paidAmount += comp.amount;
          } else if (comp.paymentStatus === "PENDING") {
            pendingAmount += comp.amount;
          }

          if (!competitionBreakdown[comp.competition]) {
            competitionBreakdown[comp.competition] = {
              count: 0,
              amount: 0,
              paid: 0,
            };
          }
          competitionBreakdown[comp.competition].count++;
          competitionBreakdown[comp.competition].amount += comp.amount;
          if (comp.paymentStatus === "SUCCESS") {
            competitionBreakdown[comp.competition].paid += comp.amount;
          }
        }
      }

      res.json({
        summary: {
          totalTeams: teams.length,
          totalAmount,
          paidAmount,
          pendingAmount,
          competitionBreakdown,
        },
      });
    } catch (error) {
      console.error("Get payment summary error:", error);
      res.status(500).json({ error: "Failed to get payment summary" });
    }
  },
);

// Get payment URL for team
app.post(
  "/api/manager/teams/:teamId/payment-url",
  managerMiddleware,
  [param("teamId").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { teamId } = req.params;

      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: { competitions: true, members: true },
      });

      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (team.managerId !== req.manager.id) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (team.status === "DRAFT") {
        return res.status(400).json({ error: "Please submit team first" });
      }

      const pendingComps = team.competitions.filter(
        (c) => c.paymentStatus === "PENDING",
      );
      if (pendingComps.length === 0) {
        return res.status(400).json({ error: "All competitions already paid" });
      }

      const amount = pendingComps.reduce((sum, c) => sum + c.amount, 0);
      const competitionIds = pendingComps.map((c) => c.id);

      const paymentUrl = new URL(
        process.env.VITE_UNIVERSITY_PAYMENT_URL ||
          "https://university.edu/payment",
      );
      paymentUrl.searchParams.set("team_id", teamId);
      paymentUrl.searchParams.set("manager_id", req.manager.id);
      paymentUrl.searchParams.set("registration_code", team.registrationCode);
      paymentUrl.searchParams.set("team_name", team.teamName);
      paymentUrl.searchParams.set("amount", amount.toString());
      paymentUrl.searchParams.set("email", req.manager.email);
      paymentUrl.searchParams.set("competition_ids", competitionIds.join(","));
      paymentUrl.searchParams.set(
        "callback_url",
        `${process.env.APP_URL}/payment-callback`,
      );

      res.json({
        paymentUrl: paymentUrl.toString(),
        amount,
        registrationCode: team.registrationCode,
        competitions: pendingComps.map((c) => c.competition),
      });
    } catch (error) {
      console.error("Get payment URL error:", error);
      res.status(500).json({ error: "Failed to get payment URL" });
    }
  },
);

// ============================================
// REGISTRATION ROUTES
// ============================================

// Create or update registration
app.post(
  "/api/registrations",
  authMiddleware,
  registrationValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const data = sanitizeObject(req.body);

      // Verify email matches token
      if (data.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res
          .status(403)
          .json({ error: "Email mismatch with authenticated user" });
      }

      // Check for existing non-draft registration
      const existing = await prisma.team.findUnique({
        where: {
          leaderEmail_competition: {
            leaderEmail: data.leaderEmail.toLowerCase(),
            competition: data.competition,
          },
        },
      });

      if (existing && existing.status !== "DRAFT") {
        return res.status(400).json({
          error: "You already have an active registration for this category",
          registrationCode: existing.registrationCode,
        });
      }

      const registration = await prisma.team.upsert({
        where: {
          leaderEmail_competition: {
            leaderEmail: data.leaderEmail.toLowerCase(),
            competition: data.competition,
          },
        },
        update: {
          teamName: data.teamName,
          leaderName: data.leaderName,
          leaderPhone: data.leaderPhone,
          leaderWhatsapp: data.leaderWhatsapp,
          gender: data.gender,
          collegeName: data.collegeName,
          lastEditTimestamp: new Date(),
        },
        create: {
          id: uuidv4(),
          teamName: data.teamName,
          leaderName: data.leaderName,
          leaderEmail: data.leaderEmail.toLowerCase(),
          leaderPhone: data.leaderPhone,
          leaderWhatsapp: data.leaderWhatsapp,
          gender: data.gender,
          collegeName: data.collegeName,
          competition: data.competition,
          status: "DRAFT",
          paymentStatus: "PENDING",
        },
      });

      res.json({ success: true, registration });
    } catch (error) {
      console.error("Create registration error:", error);
      res.status(500).json({ error: "Failed to create registration" });
    }
  },
);

// Get user's registrations
app.get("/api/registrations", authMiddleware, async (req, res) => {
  try {
    const registrations = await prisma.team.findMany({
      where: { leaderEmail: req.user.email.toLowerCase() },
      include: {
        members: true,
        _count: { select: { members: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ registrations });
  } catch (error) {
    console.error("Get registrations error:", error);
    res.status(500).json({ error: "Failed to get registrations" });
  }
});

// Get single registration
app.get(
  "/api/registrations/:id",
  authMiddleware,
  [param("id").isUUID().withMessage("Invalid registration ID")],
  handleValidationErrors,
  async (req, res) => {
    try {
      const registration = await prisma.team.findUnique({
        where: { id: req.params.id },
        include: { members: true },
      });

      if (!registration) {
        return res.status(404).json({ error: "Registration not found" });
      }

      // Verify ownership
      if (
        registration.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()
      ) {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json({ registration });
    } catch (error) {
      console.error("Get registration error:", error);
      res.status(500).json({ error: "Failed to get registration" });
    }
  },
);

// Add team members
app.post(
  "/api/registrations/:id/members",
  authMiddleware,
  [param("id").isUUID(), ...memberValidation],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { members } = req.body;

      // Verify ownership
      const team = await prisma.team.findUnique({ where: { id } });
      if (!team) {
        return res.status(404).json({ error: "Registration not found" });
      }
      if (team.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (team.status === "PAID") {
        return res
          .status(400)
          .json({ error: "Cannot modify paid registration" });
      }

      // Check for duplicate emails/phones within each competition
      const competitionMembers = {};
      
      for (const member of members) {
        const compId = member.competitionId || 'default';
        if (!competitionMembers[compId]) {
          competitionMembers[compId] = { emails: new Set(), phones: new Set() };
        }
        
        const email = member.email.toLowerCase();
        const phone = member.phone.replace(/\s/g, "");
        
        if (competitionMembers[compId].emails.has(email)) {
          return res.status(400).json({ error: `Duplicate email in competition: ${email}` });
        }
        if (competitionMembers[compId].phones.has(phone)) {
          return res.status(400).json({ error: `Duplicate phone in competition: ${phone}` });
        }
        
        competitionMembers[compId].emails.add(email);
        competitionMembers[compId].phones.add(phone);
      }

      // Delete existing and create new
      await prisma.teamMember.deleteMany({ where: { teamId: id } });

      const created = await prisma.teamMember.createMany({
        data: members.map((m) => ({
          id: uuidv4(),
          teamId: id,
          name: sanitizeInput(m.name),
          email: sanitizeInput(m.email.toLowerCase()),
          phone: sanitizeInput(m.phone),
          whatsapp: sanitizeInput(m.whatsapp),
          gender: m.gender || "male",
          role: sanitizeInput(m.role || ""),
        })),
      });

      await prisma.team.update({
        where: { id },
        data: { lastEditTimestamp: new Date() },
      });

      res.json({ success: true, count: created.count });
    } catch (error) {
      console.error("Add members error:", error);
      res.status(500).json({ error: "Failed to add team members" });
    }
  },
);

// Submit registration
app.post(
  "/api/registrations/:id/submit",
  authMiddleware,
  [param("id").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;

      const team = await prisma.team.findUnique({
        where: { id },
        include: { members: true, competitions: true },
      });

      if (!team) {
        return res.status(404).json({ error: "Registration not found" });
      }
      if (team.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (team.status !== "DRAFT") {
        return res
          .status(400)
          .json({ error: "Registration already submitted" });
      }

      // Validate requirements
      const errors = [];
      if (!team.idCardUrl) errors.push("ID Card document required");
      if (!team.bonafideUrl) errors.push("Bonafide certificate required");
      if (team.members.length < 2)
        errors.push("Minimum 2 team members required");
      if (team.members.length > 40)
        errors.push("Maximum 40 team members allowed");

      if (errors.length > 0) {
        return res
          .status(400)
          .json({ error: "Validation failed", details: errors });
      }

      // Get competition from first competition entry
      const competition = team.competitions[0]?.competition || "REG";
      const registrationCode = generateRegistrationCode(competition);

      // For now, skip payment and mark as PAID directly
      const updated = await prisma.team.update({
        where: { id },
        data: {
          status: "PAID",
          paymentStatus: "SUCCESS",
          registrationCode,
          submittedAt: new Date(),
          lastEditTimestamp: new Date(),
        },
      });

      // Send confirmation email
      const competitionsDisplay = team.competitions.map(c => c.competition.toUpperCase()).join(", ");
      await emailTransporter.sendMail({
        from: `"YouthVibe 2026" <${process.env.GMAIL_USER}>`,
        to: team.leaderEmail,
        subject: "YouthVibe 2026 - Registration Confirmed! 🎉",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #fff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #e3a458; margin: 0;">🎉 Registration Confirmed!</h1>
            </div>
            <p>Dear ${team.leaderName},</p>
            <p>Congratulations! Your registration for YouthVibe 2026 has been confirmed!</p>
            <div style="background: #252525; padding: 20px; border-radius: 12px; margin: 20px 0;">
              <p><strong style="color: #e3a458;">Team:</strong> ${team.teamName}</p>
              <p><strong style="color: #e3a458;">Category:</strong> ${competitionsDisplay}</p>
              <p><strong style="color: #e3a458;">Registration Code:</strong> ${registrationCode}</p>
              <p><strong style="color: #e3a458;">Members:</strong> ${team.members.length}</p>
              <p><strong style="color: #4ade80;">Status:</strong> ✅ CONFIRMED</p>
            </div>
            <p style="color: #4ade80;">Your spot is secured! See you at the event!</p>
            <p style="color: #888; margin-top: 20px;">Keep this email for your records. Show your registration code at the venue.</p>
          </div>
        `,
      });

      res.json({ success: true, registration: updated, registrationCode });
    } catch (error) {
      console.error("Submit registration error:", error);
      res.status(500).json({ error: "Failed to submit registration" });
    }
  },
);

// ============================================
// FILE UPLOAD ROUTES
// ============================================

const ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

app.post(
  "/api/uploads/presigned-url",
  authMiddleware,
  [
    body("registrationId")
      .isUUID()
      .withMessage("Valid registration ID required"),
    body("fileType")
      .isIn(["idCard", "bonafide", "teamLogo"])
      .withMessage("Invalid file type"),
    body("contentType")
      .isIn(ALLOWED_CONTENT_TYPES)
      .withMessage("Invalid content type"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { registrationId, fileType, contentType } = req.body;

      // Verify ownership
      const team = await prisma.team.findUnique({
        where: { id: registrationId },
      });
      if (!team) {
        return res.status(404).json({ error: "Registration not found" });
      }
      if (team.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: "Access denied" });
      }

      const extension = contentType.split("/")[1];
      const key = `registrations/${registrationId}/${fileType}-${Date.now()}.${extension}`;

      const command = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        ContentType: contentType,
        ServerSideEncryption: "AES256",
        Metadata: {
          "registration-id": registrationId,
          "file-type": fileType,
          "uploaded-by": req.user.email,
        },
      });

      const uploadUrl = await getSignedUrl(s3Client, command, {
        expiresIn: 300,
      });
      const publicUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

      res.json({ uploadUrl, key, publicUrl });
    } catch (error) {
      console.error("Generate presigned URL error:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  },
);

app.post(
  "/api/registrations/:id/documents",
  authMiddleware,
  [
    param("id").isUUID(),
    body("fileType").isIn(["idCard", "bonafide", "teamLogo"]),
    body("fileKey").isString().notEmpty(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { fileType, fileKey } = req.body;

      const team = await prisma.team.findUnique({ where: { id } });
      if (!team) {
        return res.status(404).json({ error: "Registration not found" });
      }
      if (team.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: "Access denied" });
      }

      const publicUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}`;

      const updateData = {};
      if (fileType === "idCard") updateData.idCardUrl = publicUrl;
      else if (fileType === "bonafide") updateData.bonafideUrl = publicUrl;
      else if (fileType === "teamLogo") updateData.teamLogoUrl = publicUrl;

      await prisma.team.update({
        where: { id },
        data: { ...updateData, lastEditTimestamp: new Date() },
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Confirm upload error:", error);
      res.status(500).json({ error: "Failed to confirm upload" });
    }
  },
);

// ============================================
// PAYMENT ROUTES
// ============================================

app.post(
  "/api/payments/get-redirect-url",
  authMiddleware,
  [body("registrationId").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { registrationId } = req.body;

      const team = await prisma.team.findUnique({
        where: { id: registrationId },
        include: { members: true, competitions: true },
      });

      if (!team) {
        return res.status(404).json({ error: "Registration not found" });
      }
      if (team.leaderEmail.toLowerCase() !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: "Access denied" });
      }
      if (team.status === "DRAFT") {
        return res
          .status(400)
          .json({ error: "Please submit registration first" });
      }
      if (team.paymentStatus === "SUCCESS") {
        return res.status(400).json({ error: "Payment already completed" });
      }

      // Get event pricing (use first competition's slug)
      const competitionSlug = team.competitions[0]?.competition || "default";
      const event = await prisma.event.findFirst({
        where: { slug: competitionSlug },
      });

      const baseAmount = event?.basePrice || 500;
      const perMemberFee = event?.pricePerMember || 50;
      const amount = baseAmount + team.members.length * perMemberFee;

      const paymentUrl = new URL(
        process.env.VITE_UNIVERSITY_PAYMENT_URL ||
          "https://university.edu/payment",
      );
      paymentUrl.searchParams.set("registration_id", registrationId);
      paymentUrl.searchParams.set("registration_code", team.registrationCode);
      paymentUrl.searchParams.set("team_name", team.teamName);
      paymentUrl.searchParams.set("amount", amount.toString());
      paymentUrl.searchParams.set("email", team.leaderEmail);
      paymentUrl.searchParams.set(
        "callback_url",
        `${process.env.APP_URL}/payment-callback`,
      );

      res.json({
        paymentUrl: paymentUrl.toString(),
        amount,
        registrationCode: team.registrationCode,
      });
    } catch (error) {
      console.error("Get payment URL error:", error);
      res.status(500).json({ error: "Failed to get payment URL" });
    }
  },
);

app.post("/api/payments/callback", async (req, res) => {
  try {
    const { registration_id, transaction_id, status, signature } = req.body;

    if (!registration_id) {
      return res.status(400).json({ error: "Registration ID required" });
    }

    // TODO: Verify signature from university payment portal for security
    // const expectedSignature = crypto.createHmac('sha256', PAYMENT_SECRET).update(`${registration_id}${transaction_id}${status}`).digest('hex');
    // if (signature !== expectedSignature) return res.status(400).json({ error: 'Invalid signature' });

    const team = await prisma.team.findUnique({
      where: { id: registration_id },
    });
    if (!team) {
      return res.status(404).json({ error: "Registration not found" });
    }

    if (status === "success" && transaction_id) {
      await prisma.$transaction([
        prisma.team.update({
          where: { id: registration_id },
          data: { status: "PAID", paymentStatus: "SUCCESS" },
        }),
        prisma.payment.create({
          data: {
            id: uuidv4(),
            teamId: registration_id,
            transactionId: transaction_id,
            amount: 0,
            gateway: "university_portal",
            status: "SUCCESS",
            payloadJson: req.body,
          },
        }),
      ]);

      // Send confirmation email
      await emailTransporter.sendMail({
        from: `"YouthVibe 2026" <${process.env.GMAIL_USER}>`,
        to: team.leaderEmail,
        subject: "YouthVibe 2026 - Payment Confirmed! 🎉",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #fff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #22c55e; margin: 0;">Payment Confirmed! 🎉</h1>
            </div>
            <p>Dear ${team.leaderName},</p>
            <p>Your payment for YouthVibe 2026 has been successfully processed!</p>
            <div style="background: #252525; padding: 20px; border-radius: 12px; margin: 20px 0;">
              <p><strong style="color: #e3a458;">Team:</strong> ${team.teamName}</p>
              <p><strong style="color: #e3a458;">Registration Code:</strong> ${team.registrationCode}</p>
              <p><strong style="color: #e3a458;">Transaction ID:</strong> ${transaction_id}</p>
            </div>
            <p style="color: #22c55e; font-weight: bold;">Your registration is now complete. See you at YouthVibe 2026! 🎊</p>
          </div>
        `,
      });

      res.json({ success: true, message: "Payment confirmed" });
    } else {
      await prisma.team.update({
        where: { id: registration_id },
        data: { paymentStatus: "FAILED" },
      });
      res.json({ success: false, message: "Payment failed" });
    }
  } catch (error) {
    console.error("Payment callback error:", error);
    res.status(500).json({ error: "Failed to process payment" });
  }
});

// ============================================
// ADMIN ROUTES
// ============================================

// Admin login
app.post(
  "/api/admin/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      const admin = await prisma.admin.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (!admin) {
        // Use same message to prevent email enumeration
        return res.status(401).json({ error: "Invalid credentials" });
      }

      if (!admin.isActive) {
        return res.status(403).json({ error: "Account disabled" });
      }

      const validPassword = await bcrypt.compare(password, admin.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = generateToken({
        id: admin.id,
        email: admin.email,
        role: admin.role,
        type: "admin",
      });

      res.json({
        success: true,
        token,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  },
);

// Get all registrations (admin)
app.get(
  "/api/admin/registrations",
  adminMiddleware,
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("status")
      .optional()
      .isIn(["DRAFT", "SUBMITTED", "PAID", "CANCELLED"]),
    query("competition").optional().isString(),
    query("search").optional().isString(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const { status, competition, search } = req.query;

      const where = {};
      if (status) where.status = status;
      // Filter by competition through TeamCompetition relation
      if (competition) {
        where.competitions = {
          some: { competition: competition }
        };
      }
      if (search) {
        where.OR = [
          { teamName: { contains: search, mode: "insensitive" } },
          { registrationCode: { contains: search, mode: "insensitive" } },
          { manager: { name: { contains: search, mode: "insensitive" } } },
          { manager: { email: { contains: search, mode: "insensitive" } } },
          { manager: { collegeName: { contains: search, mode: "insensitive" } } },
        ];
      }

      const [teams, total] = await Promise.all([
        prisma.team.findMany({
          where,
          include: { 
            _count: { select: { members: true } },
            competitions: {
              select: { id: true, competition: true, paymentStatus: true }
            },
            manager: {
              select: { id: true, name: true, email: true, phone: true, collegeName: true }
            }
          },
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.team.count({ where }),
      ]);

      res.setHeader("X-Total-Count", total);
      res.json({
        teams,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      console.error("Get registrations error:", error);
      res.status(500).json({ error: "Failed to get registrations" });
    }
  },
);

// Get dashboard stats
app.get("/api/admin/stats", adminMiddleware, async (req, res) => {
  try {
    const [
      total,
      paid,
      submitted,
      draft,
      byCategory,
      recentPayments,
      totalRevenue,
    ] = await Promise.all([
      prisma.team.count(),
      prisma.team.count({ where: { status: "PAID" } }),
      prisma.team.count({ where: { status: "SUBMITTED" } }),
      prisma.team.count({ where: { status: "DRAFT" } }),
      prisma.teamCompetition.groupBy({ by: ["competition"], _count: { id: true } }),
      prisma.payment.findMany({
        where: { status: "SUCCESS" },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { manager: { select: { name: true, collegeName: true } } },
      }),
      prisma.payment.aggregate({
        where: { status: "SUCCESS" },
        _sum: { amount: true },
      }),
    ]);

    res.json({
      total,
      paid,
      submitted,
      draft,
      byCategory: byCategory.reduce((acc, item) => {
        acc[item.competition] = item._count.id;
        return acc;
      }, {}),
      recentPayments,
      totalRevenue: totalRevenue._sum.amount || 0,
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ error: "Failed to get stats" });
  }
});

// Get single registration (admin)
app.get(
  "/api/admin/registrations/:id",
  adminMiddleware,
  [param("id").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const registration = await prisma.team.findUnique({
        where: { id: req.params.id },
        include: { 
          members: {
            include: {
              teamCompetition: {
                select: { id: true, competition: true }
              }
            }
          }, 
          competitions: {
            include: {
              members: {
                select: { id: true, name: true, email: true, phone: true, gender: true, role: true, isTeamLeader: true }
              }
            }
          },
          scores: true,
          manager: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              collegeName: true,
            }
          }
        },
      });

      if (!registration) {
        return res.status(404).json({ error: "Registration not found" });
      }

      // Get payments for this team's manager
      const payments = await prisma.payment.findMany({
        where: { 
          managerId: registration.managerId,
          OR: [
            { teamId: registration.id },
            { teamId: null }
          ]
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json({ registration: { ...registration, payments } });
    } catch (error) {
      console.error("Get registration error:", error);
      res.status(500).json({ error: "Failed to get registration" });
    }
  },
);

// Verify payment manually (admin)
app.post(
  "/api/admin/verify-payment",
  adminMiddleware,
  [
    body("registrationId").isUUID(),
    body("transactionId").optional().isString(),
    body("amount").isFloat({ min: 0 }),
    body("notes").optional().isString().isLength({ max: 500 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { registrationId, transactionId, amount, notes } = req.body;

      const team = await prisma.team.findUnique({
        where: { id: registrationId },
      });
      if (!team) {
        return res.status(404).json({ error: "Registration not found" });
      }

      await prisma.$transaction([
        prisma.team.update({
          where: { id: registrationId },
          data: { status: "PAID", paymentStatus: "SUCCESS" },
        }),
        prisma.payment.create({
          data: {
            id: uuidv4(),
            teamId: registrationId,
            transactionId: transactionId || `MANUAL-${Date.now()}`,
            amount,
            gateway: "manual",
            status: "SUCCESS",
            payloadJson: {
              notes,
              verifiedBy: req.admin.email,
              verifiedAt: new Date(),
            },
          },
        }),
      ]);

      // Send confirmation email
      await emailTransporter.sendMail({
        from: `"YouthVibe 2026" <${process.env.GMAIL_USER}>`,
        to: team.leaderEmail,
        subject: "YouthVibe 2026 - Payment Verified! ✅",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #fff; padding: 40px; border-radius: 16px;">
            <h1 style="color: #22c55e; text-align: center;">Payment Verified! ✅</h1>
            <p>Dear ${team.leaderName},</p>
            <p>Your payment for YouthVibe 2026 has been verified by our team.</p>
            <div style="background: #252525; padding: 20px; border-radius: 12px; margin: 20px 0;">
              <p><strong style="color: #e3a458;">Team:</strong> ${team.teamName}</p>
              <p><strong style="color: #e3a458;">Registration Code:</strong> ${team.registrationCode}</p>
            </div>
            <p style="color: #22c55e;">Your registration is complete! See you at YouthVibe 2026! 🎊</p>
          </div>
        `,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Manual payment verification error:", error);
      res.status(500).json({ error: "Failed to verify payment" });
    }
  },
);

// Create admin (super admin only)
app.post(
  "/api/admin/users",
  superAdminMiddleware,
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }),
    body("name").trim().isLength({ min: 2, max: 100 }),
    body("role").isIn(["SUPER_ADMIN", "ORGANIZER", "JUDGE", "VOLUNTEER"]),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, password, name, role } = req.body;

      const existing = await prisma.admin.findUnique({
        where: { email: email.toLowerCase() },
      });
      if (existing) {
        return res.status(400).json({ error: "Email already exists" });
      }

      const hashedPassword = await hashPassword(password);

      const admin = await prisma.admin.create({
        data: {
          id: uuidv4(),
          email: email.toLowerCase(),
          password: hashedPassword,
          name,
          role,
        },
      });

      res.json({
        success: true,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
      });
    } catch (error) {
      console.error("Create admin error:", error);
      res.status(500).json({ error: "Failed to create admin" });
    }
  },
);

// ============================================
// EVENTS ROUTES
// ============================================

app.get("/api/events", async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
    res.json({ events });
  } catch (error) {
    console.error("Get events error:", error);
    res.status(500).json({ error: "Failed to get events" });
  }
});

app.post(
  "/api/admin/events",
  adminMiddleware,
  [
    body("name").trim().isLength({ min: 2, max: 100 }),
    body("slug")
      .trim()
      .isLength({ min: 2, max: 50 })
      .matches(/^[a-z0-9-]+$/),
    body("description").optional().trim().isLength({ max: 2000 }),
    body("tagline").optional().trim().isLength({ max: 200 }),
    body("icon").optional().trim(),
    body("posterUrl").optional().trim(),
    body("color").optional().trim(),
    body("totalPrize").optional().trim(),
    body("basePrice").isFloat({ min: 0 }),
    body("pricePerMember").isFloat({ min: 0 }),
    body("minTeamSize").isInt({ min: 1 }),
    body("maxTeamSize").isInt({ min: 1 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const data = req.body;

      const event = await prisma.event.create({
        data: {
          id: uuidv4(),
          name: data.name,
          slug: data.slug,
          description: data.description,
          tagline: data.tagline,
          icon: data.icon,
          posterUrl: data.posterUrl,
          color: data.color,
          totalPrize: data.totalPrize,
          basePrice: data.basePrice,
          pricePerMember: data.pricePerMember,
          minTeamSize: data.minTeamSize,
          maxTeamSize: data.maxTeamSize,
          startDate: data.startDate ? new Date(data.startDate) : null,
          endDate: data.endDate ? new Date(data.endDate) : null,
          sortOrder: data.sortOrder || 0,
        },
      });

      res.json({ success: true, event });
    } catch (error) {
      console.error("Create event error:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  },
);

// Get all events (admin - includes inactive)
app.get("/api/admin/events", adminMiddleware, async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        subEvents: {
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        },
      },
    });

    // Get team counts per event
    const eventStats = await prisma.teamCompetition.groupBy({
      by: ["competition"],
      _count: { id: true },
    });

    const statsMap = eventStats.reduce((acc, stat) => {
      acc[stat.competition] = stat._count.id;
      return acc;
    }, {});

    const eventsWithStats = events.map((event) => ({
      ...event,
      registeredTeams: statsMap[event.slug] || 0,
    }));

    res.json({ events: eventsWithStats });
  } catch (error) {
    console.error("Get admin events error:", error);
    res.status(500).json({ error: "Failed to get events" });
  }
});

// Get single event with sub-events (admin)
app.get("/api/admin/events/:id", adminMiddleware, async (req, res) => {
  try {
    const event = await prisma.event.findUnique({
      where: { id: req.params.id },
      include: {
        subEvents: {
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json({ event });
  } catch (error) {
    console.error("Get admin event error:", error);
    res.status(500).json({ error: "Failed to get event" });
  }
});

// Update event (admin)
app.put(
  "/api/admin/events/:id",
  adminMiddleware,
  [
    param("id").isUUID(),
    body("name").optional().trim().isLength({ min: 2, max: 100 }),
    body("description").optional().trim().isLength({ max: 2000 }),
    body("tagline").optional().trim().isLength({ max: 200 }),
    body("icon").optional().trim(),
    body("posterUrl").optional().trim(),
    body("color").optional().trim(),
    body("totalPrize").optional().trim(),
    body("basePrice").optional().isFloat({ min: 0 }),
    body("pricePerMember").optional().isFloat({ min: 0 }),
    body("minTeamSize").optional().isInt({ min: 1 }),
    body("maxTeamSize").optional().isInt({ min: 1 }),
    body("isActive").optional().isBoolean(),
    body("sortOrder").optional().isInt({ min: 0 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const data = req.body;

      const event = await prisma.event.update({
        where: { id },
        data: {
          ...(data.name && { name: data.name }),
          ...(data.description !== undefined && {
            description: data.description,
          }),
          ...(data.tagline !== undefined && { tagline: data.tagline }),
          ...(data.icon !== undefined && { icon: data.icon }),
          ...(data.posterUrl !== undefined && { posterUrl: data.posterUrl }),
          ...(data.color !== undefined && { color: data.color }),
          ...(data.totalPrize !== undefined && { totalPrize: data.totalPrize }),
          ...(data.basePrice !== undefined && { basePrice: data.basePrice }),
          ...(data.pricePerMember !== undefined && {
            pricePerMember: data.pricePerMember,
          }),
          ...(data.minTeamSize !== undefined && {
            minTeamSize: data.minTeamSize,
          }),
          ...(data.maxTeamSize !== undefined && {
            maxTeamSize: data.maxTeamSize,
          }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
          ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
          ...(data.startDate && { startDate: new Date(data.startDate) }),
          ...(data.endDate && { endDate: new Date(data.endDate) }),
        },
        include: {
          subEvents: true,
        },
      });

      res.json({ success: true, event });
    } catch (error) {
      console.error("Update event error:", error);
      res.status(500).json({ error: "Failed to update event" });
    }
  },
);

// Delete event (admin)
app.delete(
  "/api/admin/events/:id",
  adminMiddleware,
  [param("id").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      await prisma.event.delete({ where: { id: req.params.id } });
      res.json({ success: true });
    } catch (error) {
      console.error("Delete event error:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  },
);

// ============================================
// SUB-EVENTS ROUTES
// ============================================

// Get all sub-events for an event
app.get(
  "/api/admin/events/:eventId/subevents",
  adminMiddleware,
  async (req, res) => {
    try {
      const subEvents = await prisma.subEvent.findMany({
        where: { eventId: req.params.eventId },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      });
      res.json({ subEvents });
    } catch (error) {
      console.error("Get sub-events error:", error);
      res.status(500).json({ error: "Failed to get sub-events" });
    }
  },
);

// Get single sub-event
app.get(
  "/api/admin/events/:eventId/subevents/:subEventId",
  adminMiddleware,
  async (req, res) => {
    try {
      const subEvent = await prisma.subEvent.findUnique({
        where: { id: req.params.subEventId },
      });
      if (!subEvent) {
        return res.status(404).json({ error: "Sub-event not found" });
      }
      res.json({ subEvent });
    } catch (error) {
      console.error("Get sub-event error:", error);
      res.status(500).json({ error: "Failed to get sub-event" });
    }
  },
);

// Create sub-event
app.post(
  "/api/admin/events/:eventId/subevents",
  adminMiddleware,
  [
    param("eventId").isUUID(),
    body("name").trim().isLength({ min: 2, max: 100 }),
    body("slug")
      .trim()
      .isLength({ min: 2, max: 50 })
      .matches(/^[a-z0-9-]+$/),
    body("tagline").optional().trim().isLength({ max: 200 }),
    body("description").optional().trim().isLength({ max: 2000 }),
    body("posterUrl").optional().trim(),
    body("rulebookUrl").optional().trim(),
    body("minMembers").optional().isInt({ min: 1 }),
    body("maxMembers").optional().isInt({ min: 1 }),
    body("registrationFee").optional().isFloat({ min: 0 }),
    body("prizePool").optional().trim(),
    body("venue").optional().trim(),
    body("time").optional().trim(),
    body("coordinatorName").optional().trim(),
    body("coordinatorPhone").optional().trim(),
    body("guidelines").optional().trim(),
    body("judgingCriteria").optional().isArray(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { eventId } = req.params;
      const data = req.body;

      // Verify parent event exists
      const event = await prisma.event.findUnique({ where: { id: eventId } });
      if (!event) {
        return res.status(404).json({ error: "Parent event not found" });
      }

      const subEvent = await prisma.subEvent.create({
        data: {
          id: uuidv4(),
          eventId,
          name: data.name,
          slug: data.slug,
          tagline: data.tagline,
          description: data.description,
          posterUrl: data.posterUrl,
          rulebookUrl: data.rulebookUrl,
          minMembers: data.minMembers || 1,
          maxMembers: data.maxMembers || 10,
          registrationFee: data.registrationFee || 200,
          prizePool: data.prizePool,
          date: data.date ? new Date(data.date) : null,
          time: data.time,
          venue: data.venue,
          coordinatorName: data.coordinatorName,
          coordinatorPhone: data.coordinatorPhone,
          guidelines: data.guidelines,
          judgingCriteria: data.judgingCriteria || [],
          sortOrder: data.sortOrder || 0,
        },
      });

      res.json({ success: true, subEvent });
    } catch (error) {
      console.error("Create sub-event error:", error);
      if (error.code === "P2002") {
        return res
          .status(400)
          .json({
            error:
              "A sub-event with this slug already exists in this competition",
          });
      }
      res.status(500).json({ error: "Failed to create sub-event" });
    }
  },
);

// Update sub-event
app.put(
  "/api/admin/events/:eventId/subevents/:subEventId",
  adminMiddleware,
  [
    param("eventId").isUUID(),
    param("subEventId").isUUID(),
    body("name").optional().trim().isLength({ min: 2, max: 100 }),
    body("tagline").optional().trim().isLength({ max: 200 }),
    body("description").optional().trim().isLength({ max: 2000 }),
    body("posterUrl").optional().trim(),
    body("rulebookUrl").optional().trim(),
    body("minMembers").optional().isInt({ min: 1 }),
    body("maxMembers").optional().isInt({ min: 1 }),
    body("registrationFee").optional().isFloat({ min: 0 }),
    body("prizePool").optional().trim(),
    body("venue").optional().trim(),
    body("time").optional().trim(),
    body("coordinatorName").optional().trim(),
    body("coordinatorPhone").optional().trim(),
    body("guidelines").optional().trim(),
    body("judgingCriteria").optional().isArray(),
    body("isActive").optional().isBoolean(),
    body("sortOrder").optional().isInt({ min: 0 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { subEventId } = req.params;
      const data = req.body;

      const subEvent = await prisma.subEvent.update({
        where: { id: subEventId },
        data: {
          ...(data.name && { name: data.name }),
          ...(data.tagline !== undefined && { tagline: data.tagline }),
          ...(data.description !== undefined && {
            description: data.description,
          }),
          ...(data.posterUrl !== undefined && { posterUrl: data.posterUrl }),
          ...(data.rulebookUrl !== undefined && {
            rulebookUrl: data.rulebookUrl,
          }),
          ...(data.minMembers !== undefined && { minMembers: data.minMembers }),
          ...(data.maxMembers !== undefined && { maxMembers: data.maxMembers }),
          ...(data.registrationFee !== undefined && {
            registrationFee: data.registrationFee,
          }),
          ...(data.prizePool !== undefined && { prizePool: data.prizePool }),
          ...(data.date && { date: new Date(data.date) }),
          ...(data.time !== undefined && { time: data.time }),
          ...(data.venue !== undefined && { venue: data.venue }),
          ...(data.coordinatorName !== undefined && {
            coordinatorName: data.coordinatorName,
          }),
          ...(data.coordinatorPhone !== undefined && {
            coordinatorPhone: data.coordinatorPhone,
          }),
          ...(data.guidelines !== undefined && { guidelines: data.guidelines }),
          ...(data.judgingCriteria !== undefined && {
            judgingCriteria: data.judgingCriteria,
          }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
          ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        },
      });

      res.json({ success: true, subEvent });
    } catch (error) {
      console.error("Update sub-event error:", error);
      res.status(500).json({ error: "Failed to update sub-event" });
    }
  },
);

// Delete sub-event
app.delete(
  "/api/admin/events/:eventId/subevents/:subEventId",
  adminMiddleware,
  [param("eventId").isUUID(), param("subEventId").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      await prisma.subEvent.delete({ where: { id: req.params.subEventId } });
      res.json({ success: true });
    } catch (error) {
      console.error("Delete sub-event error:", error);
      res.status(500).json({ error: "Failed to delete sub-event" });
    }
  },
);

// Get S3 upload URL for event assets (posters, rulebooks)
app.post(
  "/api/admin/events/:eventId/upload-url",
  adminMiddleware,
  [
    param("eventId").isUUID(),
    body("fileType").isIn([
      "poster",
      "rulebook",
      "subevent-poster",
      "subevent-rulebook",
    ]),
    body("fileName").trim().isLength({ min: 1, max: 255 }),
    body("contentType").trim().isLength({ min: 1, max: 100 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { eventId } = req.params;
      const { fileType, fileName, contentType } = req.body;

      // Get file extension
      const ext = fileName.split(".").pop().toLowerCase();
      const timestamp = Date.now();

      // Determine folder structure
      let folder;
      if (fileType === "poster" || fileType === "subevent-poster") {
        folder = "events/posters";
      } else {
        folder = "events/rulebooks";
      }

      const key = `${folder}/${eventId}/${fileType}-${timestamp}.${ext}`;

      const command = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        ContentType: contentType,
        ServerSideEncryption: "AES256",
      });

      const uploadUrl = await getSignedUrl(s3Client, command, {
        expiresIn: 3600,
      });
      const publicUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

      res.json({
        success: true,
        uploadUrl,
        publicUrl,
        key,
      });
    } catch (error) {
      console.error("Get upload URL error:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  },
);

// ============================================
// PUBLIC EVENTS ROUTES (for frontend)
// ============================================

// Get all active events with sub-events (public)
app.get("/api/events", async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        subEvents: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        },
      },
    });
    res.json({ events });
  } catch (error) {
    console.error("Get public events error:", error);
    res.status(500).json({ error: "Failed to get events" });
  }
});

// Get single event by slug (public)
app.get("/api/events/:slug", async (req, res) => {
  try {
    const event = await prisma.event.findFirst({
      where: {
        slug: req.params.slug,
        isActive: true,
      },
      include: {
        subEvents: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json({ event });
  } catch (error) {
    console.error("Get public event error:", error);
    res.status(500).json({ error: "Failed to get event" });
  }
});

// ============================================
// ADMIN USERS ROUTES
// ============================================

// Get all admin users (admin)
app.get("/api/admin/users", adminMiddleware, async (req, res) => {
  try {
    const admins = await prisma.admin.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ admins });
  } catch (error) {
    console.error("Get admin users error:", error);
    res.status(500).json({ error: "Failed to get admin users" });
  }
});

// Update admin user (super admin only)
app.put(
  "/api/admin/users/:id",
  superAdminMiddleware,
  [
    param("id").isUUID(),
    body("name").optional().trim().isLength({ min: 2, max: 100 }),
    body("role")
      .optional()
      .isIn(["SUPER_ADMIN", "ORGANIZER", "JUDGE", "VOLUNTEER"]),
    body("isActive").optional().isBoolean(),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, role, isActive } = req.body;

      const admin = await prisma.admin.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(role && { role }),
          ...(isActive !== undefined && { isActive }),
        },
      });

      res.json({
        success: true,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
          isActive: admin.isActive,
        },
      });
    } catch (error) {
      console.error("Update admin user error:", error);
      res.status(500).json({ error: "Failed to update admin user" });
    }
  },
);

// Delete admin user (super admin only)
app.delete(
  "/api/admin/users/:id",
  superAdminMiddleware,
  [param("id").isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      // Prevent self-deletion
      if (req.params.id === req.admin.id) {
        return res
          .status(400)
          .json({ error: "Cannot delete your own account" });
      }
      await prisma.admin.delete({ where: { id: req.params.id } });
      res.json({ success: true });
    } catch (error) {
      console.error("Delete admin user error:", error);
      res.status(500).json({ error: "Failed to delete admin user" });
    }
  },
);

// Reset admin password (super admin only)
app.post(
  "/api/admin/users/:id/reset-password",
  superAdminMiddleware,
  [param("id").isUUID(), body("password").isLength({ min: 8 })],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { password } = req.body;
      const hashedPassword = await hashPassword(password);

      await prisma.admin.update({
        where: { id: req.params.id },
        data: { password: hashedPassword },
      });

      res.json({ success: true, message: "Password reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  },
);

// ============================================
// PAYMENTS ROUTES (ADMIN)
// ============================================

// Get all payments (admin)
app.get("/api/admin/payments", adminMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const where = status ? { status: status.toUpperCase() } : {};

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          team: {
            select: {
              teamName: true,
              leaderEmail: true,
              competition: true,
              registrationCode: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      prisma.payment.count({ where }),
    ]);

    // Calculate totals
    const [totals] = await Promise.all([
      prisma.payment.groupBy({
        by: ["status"],
        _sum: { amount: true },
        _count: { id: true },
      }),
    ]);

    res.json({
      payments,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totals: totals.reduce((acc, t) => {
        acc[t.status] = { amount: t._sum.amount || 0, count: t._count.id };
        return acc;
      }, {}),
    });
  } catch (error) {
    console.error("Get payments error:", error);
    res.status(500).json({ error: "Failed to get payments" });
  }
});

// ============================================
// SCORING ROUTES (EVENT-WISE)
// ============================================

// Get teams for scoring (by event/competition)
app.get("/api/admin/scoring/:eventSlug", adminMiddleware, async (req, res) => {
  try {
    const { eventSlug } = req.params;
    const { round = 1 } = req.query;

    // Get all paid teams for this event
    const teams = await prisma.team.findMany({
      where: {
        competitions: {
          some: { competition: eventSlug }
        },
        status: "PAID",
      },
      include: {
        manager: { select: { collegeName: true } },
        scores: {
          where: { round: parseInt(round) },
          include: {
            judge: { select: { id: true, name: true, email: true } },
          },
        },
        _count: { select: { members: true } },
      },
      orderBy: { teamName: "asc" },
    });

    // Get all judges assigned to this event (role JUDGE)
    const judges = await prisma.admin.findMany({
      where: { role: "JUDGE", isActive: true },
      select: { id: true, name: true, email: true },
    });

    res.json({ teams, judges, round: parseInt(round) });
  } catch (error) {
    console.error("Get scoring data error:", error);
    res.status(500).json({ error: "Failed to get scoring data" });
  }
});

// Submit score (judges only or admin)
app.post(
  "/api/admin/scores",
  adminMiddleware,
  [
    body("teamId").isUUID(),
    body("round").optional().isInt({ min: 1, max: 10 }),
    body("creativity").isFloat({ min: 0, max: 100 }),
    body("technique").isFloat({ min: 0, max: 100 }),
    body("presentation").isFloat({ min: 0, max: 100 }),
    body("teamwork").isFloat({ min: 0, max: 100 }),
    body("overall").isFloat({ min: 0, max: 100 }),
    body("remarks").optional().isString().isLength({ max: 500 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const {
        teamId,
        round = 1,
        creativity,
        technique,
        presentation,
        teamwork,
        overall,
        remarks,
      } = req.body;

      // Check if team exists
      const team = await prisma.team.findUnique({ where: { id: teamId } });
      if (!team) {
        return res.status(404).json({ error: "Team not found" });
      }

      // Upsert score
      const score = await prisma.judgeScore.upsert({
        where: {
          teamId_judgeId_round: {
            teamId,
            judgeId: req.admin.id,
            round,
          },
        },
        update: {
          creativity,
          technique,
          presentation,
          teamwork,
          overall,
          remarks: remarks || null,
        },
        create: {
          id: uuidv4(),
          teamId,
          judgeId: req.admin.id,
          round,
          creativity,
          technique,
          presentation,
          teamwork,
          overall,
          remarks: remarks || null,
        },
      });

      res.json({ success: true, score });
    } catch (error) {
      console.error("Submit score error:", error);
      res.status(500).json({ error: "Failed to submit score" });
    }
  },
);

// Get leaderboard for an event
app.get(
  "/api/admin/leaderboard/:eventSlug",
  adminMiddleware,
  async (req, res) => {
    try {
      const { eventSlug } = req.params;
      const { round = 1 } = req.query;

      // Get all teams with their average scores
      // Filter by teams that have this competition in their competitions
      const teams = await prisma.team.findMany({
        where: {
          competitions: {
            some: { competition: eventSlug }
          },
          status: "PAID",
        },
        include: {
          manager: { select: { collegeName: true } },
          scores: {
            where: { round: parseInt(round) },
          },
        },
      });

      // Calculate average scores
      const leaderboard = teams
        .map((team) => {
          const scores = team.scores;
          if (scores.length === 0) {
            return { ...team, avgScore: 0, totalJudges: 0 };
          }

          const avgScore =
            scores.reduce((acc, s) => acc + s.overall, 0) / scores.length;
          return {
            id: team.id,
            teamName: team.teamName,
            collegeName: team.manager?.collegeName || "N/A",
            avgScore: Math.round(avgScore * 10) / 10,
            totalJudges: scores.length,
            scores: {
              creativity:
                scores.reduce((acc, s) => acc + s.creativity, 0) /
                scores.length,
              technique:
                scores.reduce((acc, s) => acc + s.technique, 0) / scores.length,
              presentation:
                scores.reduce((acc, s) => acc + s.presentation, 0) /
                scores.length,
              teamwork:
                scores.reduce((acc, s) => acc + s.teamwork, 0) / scores.length,
            },
          };
        })
        .sort((a, b) => b.avgScore - a.avgScore);

      res.json({ leaderboard, round: parseInt(round) });
    } catch (error) {
      console.error("Get leaderboard error:", error);
      res.status(500).json({ error: "Failed to get leaderboard" });
    }
  },
);

// Get judge's assigned scores
app.get("/api/judge/my-scores", adminMiddleware, async (req, res) => {
  try {
    if (req.admin.role !== "JUDGE" && req.admin.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ error: "Access denied. Judge role required." });
    }

    const scores = await prisma.judgeScore.findMany({
      where: { judgeId: req.admin.id },
      include: {
        team: {
          select: { teamName: true, collegeName: true, competition: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ scores });
  } catch (error) {
    console.error("Get judge scores error:", error);
    res.status(500).json({ error: "Failed to get scores" });
  }
});

// Get teams pending scoring for a judge
app.get("/api/judge/pending/:eventSlug", adminMiddleware, async (req, res) => {
  try {
    const { eventSlug } = req.params;
    const { round = 1 } = req.query;

    if (req.admin.role !== "JUDGE" && req.admin.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ error: "Access denied. Judge role required." });
    }

    // Get all paid teams that this judge hasn't scored yet
    const allTeams = await prisma.team.findMany({
      where: {
        competitions: {
          some: { competition: eventSlug }
        },
        status: "PAID",
      },
      include: {
        _count: { select: { members: true } },
      },
    });

    const scoredTeamIds = await prisma.judgeScore.findMany({
      where: {
        judgeId: req.admin.id,
        round: parseInt(round),
      },
      select: { teamId: true },
    });

    const scoredIds = new Set(scoredTeamIds.map((s) => s.teamId));
    const pendingTeams = allTeams.filter((t) => !scoredIds.has(t.id));
    const scoredTeams = allTeams.filter((t) => scoredIds.has(t.id));

    res.json({
      pending: pendingTeams,
      scored: scoredTeams,
      total: allTeams.length,
      round: parseInt(round),
    });
  } catch (error) {
    console.error("Get pending teams error:", error);
    res.status(500).json({ error: "Failed to get pending teams" });
  }
});

// ============================================
// ACTIVITY LOGS (Recent Activity)
// ============================================

app.get("/api/admin/activity", adminMiddleware, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get recent registrations
    const recentTeams = await prisma.team.findMany({
      take: parseInt(limit),
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        teamName: true,
        status: true,
        createdAt: true,
        submittedAt: true,
        competitions: {
          select: { competition: true },
          take: 1,
        },
      },
    });

    // Get recent payments
    const recentPayments = await prisma.payment.findMany({
      take: parseInt(limit),
      orderBy: { createdAt: "desc" },
      include: {
        manager: { select: { name: true, collegeName: true } },
      },
    });

    // Combine and sort by date
    const activities = [
      ...recentTeams.map((t) => ({
        id: `reg-${t.id}`,
        type:
          t.status === "PAID"
            ? "payment"
            : t.status === "SUBMITTED"
              ? "submission"
              : "registration",
        message:
          t.status === "PAID"
            ? `Team "${t.teamName}" completed payment`
            : t.status === "SUBMITTED"
              ? `Team "${t.teamName}" submitted registration`
              : `Team "${t.teamName}" started registration`,
        icon:
          t.status === "PAID" ? "✅" : t.status === "SUBMITTED" ? "📝" : "🆕",
        competition: t.competitions?.[0]?.competition || "GENERAL",
        createdAt: t.submittedAt || t.createdAt,
      })),
      ...recentPayments.map((p) => ({
        id: `pay-${p.id}`,
        type: "payment",
        message: `Payment ${p.status === "SUCCESS" ? "received" : p.status.toLowerCase()} from "${p.manager?.name || 'Unknown'}" - ₹${p.amount}`,
        icon:
          p.status === "SUCCESS" ? "💰" : p.status === "FAILED" ? "❌" : "⏳",
        createdAt: p.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, parseInt(limit));

    res.json({ activities });
  } catch (error) {
    console.error("Get activity error:", error);
    res.status(500).json({ error: "Failed to get activity" });
  }
});

// ============================================
// ANNOUNCEMENTS MANAGEMENT
// ============================================

// Get all announcements
app.get("/api/admin/announcements", adminMiddleware, async (req, res) => {
  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ announcements });
  } catch (error) {
    console.error("Get announcements error:", error);
    res.status(500).json({ error: "Failed to get announcements" });
  }
});

// Get active announcements (public)
app.get("/api/announcements", async (req, res) => {
  try {
    const { category, type } = req.query;
    const where = { isActive: true };
    if (category && category !== "ALL") {
      where.OR = [{ category }, { category: "ALL" }];
    }
    if (type) {
      where.type = type;
    }
    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });
    res.json({ announcements });
  } catch (error) {
    console.error("Get public announcements error:", error);
    res.status(500).json({ error: "Failed to get announcements" });
  }
});

// Get announcements for managers (authenticated)
app.get("/api/manager/announcements", managerMiddleware, async (req, res) => {
  try {
    const { category, type } = req.query;
    const where = { isActive: true };
    if (category && category !== "ALL") {
      where.OR = [{ category }, { category: "ALL" }];
    }
    if (type) {
      where.type = type;
    }
    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });
    res.json({ announcements });
  } catch (error) {
    console.error("Get manager announcements error:", error);
    res.status(500).json({ error: "Failed to get announcements" });
  }
});

// Create announcement
app.post("/api/admin/announcements", adminMiddleware, async (req, res) => {
  try {
    const { title, content, category, priority, isActive, type, attachmentUrl, attachmentName, attachmentType } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        category: category || "ALL",
        priority: priority || "NORMAL",
        type: type || "ANNOUNCEMENT",
        isActive: isActive !== false,
        attachmentUrl: attachmentUrl || null,
        attachmentName: attachmentName || null,
        attachmentType: attachmentType || null,
      },
    });
    res.status(201).json({ announcement });
  } catch (error) {
    console.error("Create announcement error:", error);
    res.status(500).json({ error: "Failed to create announcement" });
  }
});

// Update announcement
app.put("/api/admin/announcements/:id", adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, priority, isActive, type, attachmentUrl, attachmentName, attachmentType } = req.body;

    const announcement = await prisma.announcement.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(category && { category }),
        ...(priority && { priority }),
        ...(type && { type }),
        ...(typeof isActive === "boolean" && { isActive }),
        ...(attachmentUrl !== undefined && { attachmentUrl }),
        ...(attachmentName !== undefined && { attachmentName }),
        ...(attachmentType !== undefined && { attachmentType }),
      },
    });
    res.json({ announcement });
  } catch (error) {
    console.error("Update announcement error:", error);
    res.status(500).json({ error: "Failed to update announcement" });
  }
});

// Delete announcement
app.delete(
  "/api/admin/announcements/:id",
  adminMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;
      await prisma.announcement.delete({ where: { id } });
      res.json({ message: "Announcement deleted" });
    } catch (error) {
      console.error("Delete announcement error:", error);
      res.status(500).json({ error: "Failed to delete announcement" });
    }
  },
);

// Upload file for announcement/guideline
app.post(
  "/api/admin/announcements/upload",
  adminMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Generate file key
      const extension = file.originalname.split(".").pop().toLowerCase();
      const timestamp = Date.now();
      const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
      const key = `announcements/${timestamp}-${sanitizedName}`;

      // Upload to S3 with public-read ACL for announcements
      const command = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      });

      await s3Client.send(command);

      // Generate presigned URL for immediate access (7 days)
      const getCommand = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
      });
      const presignedUrl = await getSignedUrl(s3Client, getCommand, { expiresIn: 604800 });

      res.json({
        success: true,
        url: presignedUrl,
        key: key, // Store this in DB for regenerating URLs
        name: file.originalname,
        type: extension,
        size: file.size,
      });
    } catch (error) {
      console.error("Upload announcement file error:", error);
      res.status(500).json({ error: "Failed to upload file" });
    }
  }
);

// Get presigned download URL for any S3 file
app.post("/api/uploads/presigned-download", adminMiddleware, async (req, res) => {
  try {
    const { key } = req.body;

    if (!key) {
      return res.status(400).json({ error: "File key is required" });
    }

    // Clean the key if it's a full URL
    let cleanKey = key;
    if (key.includes("amazonaws.com/")) {
      cleanKey = key.split("amazonaws.com/")[1].split("?")[0];
    }
    // Decode URL encoded characters
    cleanKey = decodeURIComponent(cleanKey);

    const command = new GetObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: cleanKey,
    });
    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    res.json({ 
      success: true, 
      url: presignedUrl,
    });
  } catch (error) {
    console.error("Get presigned download URL error:", error);
    res.status(500).json({ error: "Failed to get download URL" });
  }
});

// Get fresh presigned URL for announcement attachment
app.get("/api/announcements/attachment/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const announcement = await prisma.announcement.findUnique({
      where: { id },
      select: { attachmentUrl: true, attachmentName: true },
    });

    if (!announcement || !announcement.attachmentUrl) {
      return res.status(404).json({ error: "Attachment not found" });
    }

    // Extract key from URL or use stored key
    let key = announcement.attachmentUrl;
    if (key.includes("amazonaws.com/")) {
      key = key.split("amazonaws.com/")[1].split("?")[0];
    }

    const command = new GetObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
    });
    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    res.json({ 
      success: true, 
      url: presignedUrl,
      name: announcement.attachmentName,
    });
  } catch (error) {
    console.error("Get attachment URL error:", error);
    res.status(500).json({ error: "Failed to get attachment URL" });
  }
});

// Send announcement via email to all participants
app.post(
  "/api/admin/announcements/:id/send-email",
  adminMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { category } = req.body;

      // Get the announcement
      const announcement = await prisma.announcement.findUnique({
        where: { id },
      });

      if (!announcement) {
        return res.status(404).json({ error: "Announcement not found" });
      }

      // Build filter for teams
      const teamWhere = {
        status: { in: ["SUBMITTED", "PAID"] },
      };

      // If category is specific, filter by competition
      if (category && category !== "ALL") {
        teamWhere.competition = category;
      }

      // Get all team leaders' emails
      const teams = await prisma.team.findMany({
        where: teamWhere,
        select: {
          id: true,
          teamName: true,
          leaderEmail: true,
          leaderName: true,
          competition: true,
        },
      });

      if (teams.length === 0) {
        return res
          .status(400)
          .json({ error: "No participants found to send email" });
      }

      // Get unique emails
      const uniqueEmails = [
        ...new Set(teams.map((t) => t.leaderEmail).filter(Boolean)),
      ];

      // Priority styling
      const priorityStyles = {
        LOW: { color: "#6b7280", label: "Info" },
        NORMAL: { color: "#3b82f6", label: "Update" },
        HIGH: { color: "#f97316", label: "Important" },
        URGENT: { color: "#ef4444", label: "Urgent" },
      };

      const priorityInfo =
        priorityStyles[announcement.priority] || priorityStyles.NORMAL;

      // Build email HTML
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>YouthVibe 2026 Announcement</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f0eb;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #e3a458 0%, #c88c3d 100%); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">YouthVibe 2026</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0; font-size: 14px;">Official Announcement</p>
            </div>
            
            <!-- Priority Badge -->
            <div style="background: white; padding: 20px; text-align: center; border-bottom: 1px solid #e5e5e5;">
              <span style="background-color: ${priorityInfo.color}; color: white; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase;">
                ${priorityInfo.label}
              </span>
            </div>
            
            <!-- Content -->
            <div style="background: white; padding: 30px;">
              <h2 style="color: #2d2d2d; margin: 0 0 20px 0; font-size: 22px; line-height: 1.3;">
                ${announcement.title}
              </h2>
              <div style="color: #4a4a4a; font-size: 16px; line-height: 1.7; white-space: pre-wrap;">
                ${announcement.content}
              </div>
              
              ${
                announcement.category && announcement.category !== "ALL"
                  ? `
              <div style="margin-top: 20px; padding: 12px 16px; background-color: #f5f0eb; border-radius: 8px;">
                <p style="margin: 0; color: #666; font-size: 13px;">
                  📌 This announcement is for: <strong>${announcement.category}</strong> category participants
                </p>
              </div>
              `
                  : ""
              }
            </div>
            
            <!-- Footer -->
            <div style="background: #2d2d2d; padding: 25px 30px; border-radius: 0 0 16px 16px; text-align: center;">
              <p style="color: #aaa; margin: 0 0 10px 0; font-size: 13px;">
                You received this email because you're registered for YouthVibe 2026
              </p>
              <p style="color: #888; margin: 0; font-size: 12px;">
                Lovely Professional University, Jalandhar, Punjab
              </p>
              <div style="margin-top: 15px;">
                <a href="${process.env.APP_URL || "http://localhost:5173"}/dashboard" 
                   style="display: inline-block; background: linear-gradient(135deg, #e3a458 0%, #c88c3d 100%); color: white; padding: 10px 24px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: bold;">
                  View Dashboard
                </a>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Send emails in batches to avoid rate limiting
      const batchSize = 10;
      let sentCount = 0;
      let failedCount = 0;
      const errors = [];

      for (let i = 0; i < uniqueEmails.length; i += batchSize) {
        const batch = uniqueEmails.slice(i, i + batchSize);

        const emailPromises = batch.map(async (email) => {
          try {
            await emailTransporter.sendMail({
              from: `"YouthVibe 2026" <${process.env.GMAIL_USER}>`,
              to: email,
              subject: `[YouthVibe 2026] ${announcement.priority === "URGENT" ? "🚨 " : ""}${announcement.title}`,
              html: emailHtml,
            });
            sentCount++;
          } catch (err) {
            failedCount++;
            errors.push({ email, error: err.message });
          }
        });

        await Promise.all(emailPromises);

        // Small delay between batches
        if (i + batchSize < uniqueEmails.length) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      // Log the email activity
      await prisma.activityLog.create({
        data: {
          action: "ANNOUNCEMENT_EMAIL_SENT",
          entityType: "ANNOUNCEMENT",
          entityId: announcement.id,
          adminId: req.admin.id,
          details: JSON.stringify({
            announcementTitle: announcement.title,
            totalRecipients: uniqueEmails.length,
            sentCount,
            failedCount,
          }),
        },
      });

      res.json({
        message: `Announcement sent to ${sentCount} participants`,
        totalRecipients: uniqueEmails.length,
        sentCount,
        failedCount,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error) {
      console.error("Send announcement email error:", error);
      res.status(500).json({ error: "Failed to send announcement email" });
    }
  },
);

// ============================================
// REPORTS & ANALYTICS
// ============================================

// Get report statistics
app.get("/api/admin/reports", adminMiddleware, async (req, res) => {
  try {
    const { dateRange = "all" } = req.query;

    // Calculate date filter
    let dateFilter = {};
    const now = new Date();
    if (dateRange === "week") {
      dateFilter = {
        createdAt: { gte: new Date(now - 7 * 24 * 60 * 60 * 1000) },
      };
    } else if (dateRange === "month") {
      dateFilter = {
        createdAt: { gte: new Date(now - 30 * 24 * 60 * 60 * 1000) },
      };
    } else if (dateRange === "quarter") {
      dateFilter = {
        createdAt: { gte: new Date(now - 90 * 24 * 60 * 60 * 1000) },
      };
    }

    // Total registrations
    const totalRegistrations = await prisma.team.count({ where: dateFilter });

    // Total revenue
    const payments = await prisma.payment.findMany({
      where: { ...dateFilter, status: "SUCCESS" },
      select: { amount: true },
    });
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    // Average team size
    const teams = await prisma.team.findMany({
      where: dateFilter,
      include: { _count: { select: { members: true } } },
    });
    const avgTeamSize =
      teams.length > 0
        ? Math.round(
            teams.reduce((sum, t) => sum + t._count.members, 0) / teams.length,
          )
        : 0;

    // Paid vs submitted (conversion rate)
    const paidTeams = await prisma.team.count({
      where: { ...dateFilter, status: "PAID" },
    });
    const submittedTeams = await prisma.team.count({
      where: { ...dateFilter, status: { in: ["SUBMITTED", "PAID"] } },
    });
    const conversionRate =
      submittedTeams > 0 ? Math.round((paidTeams / submittedTeams) * 100) : 0;

    // Category breakdown (from TeamCompetition table)
    const categoryStats = await prisma.teamCompetition.groupBy({
      by: ["competition"],
      where: dateFilter,
      _count: { id: true },
    });

    // Top category
    const topCategory = categoryStats.sort(
      (a, b) => b._count.id - a._count.id,
    )[0];

    // Top colleges (from Manager table, grouped by collegeName)
    const collegeStats = await prisma.manager.groupBy({
      by: ["collegeName"],
      where: dateFilter,
      _count: { id: true },
    });
    const topCollege = collegeStats.sort(
      (a, b) => b._count.id - a._count.id,
    )[0];

    // Registrations over time (last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const count = await prisma.team.count({
        where: {
          createdAt: { gte: date, lt: nextDate },
        },
      });
      last7Days.push({
        date: date.toISOString().split("T")[0],
        count,
      });
    }

    // Payment status breakdown
    const paymentStatusStats = await prisma.payment.groupBy({
      by: ["status"],
      where: dateFilter,
      _count: { id: true },
      _sum: { amount: true },
    });

    res.json({
      stats: {
        totalRegistrations,
        totalRevenue,
        avgTeamSize,
        conversionRate,
        paidTeams,
        submittedTeams,
        topCategory: topCategory?.competition || "N/A",
        topCollege: topCollege?.collegeName || "N/A",
      },
      categoryBreakdown: categoryStats.map((c) => ({
        category: c.competition,
        count: c._count.id,
      })),
      registrationTrend: last7Days,
      paymentBreakdown: paymentStatusStats.map((p) => ({
        status: p.status,
        count: p._count.id,
        total: p._sum.amount || 0,
      })),
      collegeStats: collegeStats.slice(0, 10).map((c) => ({
        college: c.collegeName,
        count: c._count.id,
      })),
    });
  } catch (error) {
    console.error("Get reports error:", error);
    res.status(500).json({ error: "Failed to get reports" });
  }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      database: "connected",
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      database: "disconnected",
    });
  }
});

// ============================================
// AI CHATBOT WITH MISTRAL API
// ============================================

// YouthVibe 2026 Event Context for the AI
const YOUTHVIBE_CONTEXT = `
You are the official AI assistant for YouthVibe 2026, a grand inter-college cultural fest organized by Lovely Professional University (LPU), Jalandhar, Punjab, India.

EVENT DETAILS:
- Event Name: YouthVibe 2026
- Date: March 15-17, 2026 (3 days)
- Venue: Lovely Professional University, Jalandhar, Punjab
- Organized by: Student Council, LPU
- Contact Email: youthvibe2026@lpu.co.in
- Contact Phone: +91 98765 43210

COMPETITION CATEGORIES & FEES:
1. MUSIC (🎵) - Solo/Band performances, Singing, Instrumental
   - Team Size: 1-10 members
   - Entry Fee: ₹500
   
2. DANCE (💃) - Solo/Group dance, Choreography, Traditional & Western
   - Team Size: 1-20 members
   - Entry Fee: ₹750
   
3. TECHNICAL (💻) - Hackathons, Coding competitions, Robotics
   - Team Size: 2-5 members
   - Entry Fee: ₹400
   
4. ARTS & CRAFTS (🎨) - Painting, Sketching, Sculpture, Digital Art
   - Team Size: 1-3 members
   - Entry Fee: ₹300
   
5. FASHION (👗) - Fashion shows, Costume design, Ramp walk
   - Team Size: 5-25 members
   - Entry Fee: ₹1000
   
6. GAMING (🎮) - BGMI, Valorant, FIFA, Chess tournaments
   - Team Size: 1-5 members
   - Entry Fee: ₹250
   
7. DRAMA & THEATER (🎭) - Skits, Street plays, One-act plays
   - Team Size: 5-15 members
   - Entry Fee: ₹600
   
8. SPORTS (🏆) - Arm Wrestling, Athletics, Team sports
   - Team Size: 1-12 members
   - Entry Fee: ₹350

REGISTRATION PROCESS:
1. Visit the YouthVibe website and click "Register"
2. Fill in team leader information (name, email, phone, WhatsApp)
3. Upload required documents: College ID card and Bonafide certificate
4. Add team members (minimum 2, maximum varies by category)
5. Review all information and submit
6. Registration is currently FREE (no payment required for testing phase)
7. You'll receive a confirmation email with your registration code

REQUIRED DOCUMENTS:
- College ID Card (image or PDF)
- Bonafide Certificate (image or PDF)
- Team Logo (optional)

IMPORTANT RULES:
- All participants must be current college students
- Each team member must provide valid contact information
- Teams can only register for ONE category
- Registration code must be shown at the venue
- Late registrations may not be accepted

PRIZES:
- Winner: ₹50,000 + Trophy + Certificates
- Runner-up: ₹30,000 + Trophy + Certificates
- Second Runner-up: ₹15,000 + Certificates
- Special category prizes available

FACILITIES:
- Free parking for participants
- Food stalls and refreshments available
- First aid and medical facilities
- Waiting rooms and green rooms for performers
- Professional sound and lighting equipment

GENERAL FAQs:
- Accommodation is NOT provided, but we can help arrange nearby hotels
- Participants must arrive 1 hour before their scheduled event
- Results will be announced on the same day
- Certificates will be provided to all participants
- Photography and videography by official team only

Be helpful, friendly, and concise. If you don't know something specific, direct them to contact the organizers. Always encourage registration!
`;

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    // Check if Mistral API key is configured
    const mistralApiKey = process.env.MISTRAL_API_KEY;
    if (!mistralApiKey) {
      // Fallback to rule-based responses if no API key
      const fallbackResponse = getFallbackResponse(message);
      return res.json({ response: fallbackResponse });
    }

    // Build messages array for Mistral
    const messages = [
      { role: "system", content: YOUTHVIBE_CONTEXT },
      ...history.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: "user", content: message },
    ];

    // Call Mistral API
    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + mistralApiKey,
      },
      body: JSON.stringify({
        model: "mistral-small-latest",
        messages: messages,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Mistral API error:", errorData);
      // Fallback to rule-based response
      const fallbackResponse = getFallbackResponse(message);
      return res.json({ response: fallbackResponse });
    }

    const data = await response.json();
    const assistantMessage =
      data.choices[0]?.message?.content ||
      "I apologize, but I couldn't generate a response. Please try again.";

    res.json({ response: assistantMessage });
  } catch (error) {
    console.error("Chat error:", error);
    // Fallback response
    const fallbackResponse = getFallbackResponse(req.body?.message || "");
    res.json({ response: fallbackResponse });
  }
});

// Fallback rule-based responses when Mistral API is unavailable
function getFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();

  if (
    lowerMessage.includes("event") ||
    lowerMessage.includes("category") ||
    lowerMessage.includes("competition")
  ) {
    return "🎉 YouthVibe 2026 features 8 exciting categories:\n\n🎵 Music - Solo/Band (₹500, 1-10 members)\n💃 Dance - Solo/Group (₹750, 1-20 members)\n💻 Technical - Hackathons (₹400, 2-5 members)\n🎨 Arts & Crafts - Painting/Digital (₹300, 1-3 members)\n👗 Fashion - Fashion shows (₹1000, 5-25 members)\n🎮 Gaming - BGMI/Valorant/FIFA (₹250, 1-5 members)\n🎭 Drama - Skits/Plays (₹600, 5-15 members)\n🏆 Sports - Athletics (₹350, 1-12 members)\n\nWhich category interests you?";
  }

  if (
    lowerMessage.includes("register") ||
    lowerMessage.includes("how to") ||
    lowerMessage.includes("sign up")
  ) {
    return '📝 Registration is easy!\n\n1. Click "Register" on our website\n2. Fill team leader details (name, email, phone)\n3. Upload College ID & Bonafide Certificate\n4. Add your team members\n5. Review and submit!\n\nRegistration is currently FREE! You\'ll get a confirmation email with your registration code. Need help getting started?';
  }

  if (
    lowerMessage.includes("fee") ||
    lowerMessage.includes("cost") ||
    lowerMessage.includes("price") ||
    lowerMessage.includes("payment")
  ) {
    return "💰 Entry fees vary by category:\n\n• Music: ₹500\n• Dance: ₹750\n• Technical: ₹400\n• Arts: ₹300\n• Fashion: ₹1000\n• Gaming: ₹250\n• Drama: ₹600\n• Sports: ₹350\n\nGood news: Registration is currently FREE for the testing phase! 🎉";
  }

  if (
    lowerMessage.includes("team size") ||
    lowerMessage.includes("member") ||
    lowerMessage.includes("how many")
  ) {
    return "👥 Team size requirements:\n\n• Music: 1-10 members\n• Dance: 1-20 members\n• Technical: 2-5 members\n• Arts: 1-3 members\n• Fashion: 5-25 members\n• Gaming: 1-5 members\n• Drama: 5-15 members\n• Sports: 1-12 members\n\nMinimum 2 members required for registration. The team leader counts as a member!";
  }

  if (
    lowerMessage.includes("date") ||
    lowerMessage.includes("when") ||
    lowerMessage.includes("schedule")
  ) {
    return "📅 YouthVibe 2026 Event Schedule:\n\n📍 Dates: March 15-17, 2026 (3 days!)\n📍 Venue: Lovely Professional University, Jalandhar, Punjab\n📍 Timings: 9:00 AM - 8:00 PM daily\n\nArrive 1 hour before your scheduled event. Results announced same day! 🏆";
  }

  if (
    lowerMessage.includes("contact") ||
    lowerMessage.includes("help") ||
    lowerMessage.includes("support") ||
    lowerMessage.includes("email")
  ) {
    return "📞 Contact Us:\n\n📧 Email: youthvibe2026@lpu.co.in\n📱 Phone: +91 98765 43210\n📍 Venue: Lovely Professional University, Jalandhar, Punjab\n\nOur team is available 9 AM - 6 PM on weekdays. For urgent queries, use WhatsApp!";
  }

  if (
    lowerMessage.includes("prize") ||
    lowerMessage.includes("winner") ||
    lowerMessage.includes("award")
  ) {
    return "🏆 Exciting Prizes Await!\n\n🥇 Winner: ₹50,000 + Trophy + Certificate\n🥈 Runner-up: ₹30,000 + Trophy + Certificate\n🥉 Second Runner-up: ₹15,000 + Certificate\n\nPlus special category prizes! All participants receive participation certificates. 🎖️";
  }

  if (
    lowerMessage.includes("document") ||
    lowerMessage.includes("upload") ||
    lowerMessage.includes("id card") ||
    lowerMessage.includes("bonafide")
  ) {
    return "📄 Required Documents:\n\n✅ College ID Card (required)\n✅ Bonafide Certificate (required)\n📷 Team Logo (optional)\n\nAccepted formats: JPG, PNG, PDF (max 10MB each). Make sure documents are clear and readable!";
  }

  if (
    lowerMessage.includes("hi") ||
    lowerMessage.includes("hello") ||
    lowerMessage.includes("hey")
  ) {
    return "👋 Hello! Welcome to YouthVibe 2026!\n\nI'm here to help you with:\n• Event categories and details\n• Registration process\n• Fees and team sizes\n• Dates and venue info\n\nWhat would you like to know?";
  }

  // Default response
  return "I'm the YouthVibe 2026 assistant! I can help you with:\n\n🎭 Event categories and competitions\n📝 Registration process\n💰 Entry fees\n👥 Team size requirements\n📅 Event dates and schedule\n🏆 Prizes and awards\n\nWhat would you like to know about YouthVibe 2026? Or feel free to contact us at youthvibe2026@lpu.co.in!";
}

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    error:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  await prisma.$disconnect();
  process.exit(0);
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   🎉 YouthVibe 2026 Server Running                   ║
  ║                                                       ║
  ║   Port: ${PORT}                                          ║
  ║   Environment: ${process.env.NODE_ENV || "development"}                        ║
  ║                                                       ║
  ║   Security: ✅ Helmet, CORS, Rate Limiting, HPP      ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝
  `);
});

export default app;
