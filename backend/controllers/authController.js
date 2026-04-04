// backend/controllers/authController.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Resend } = require("resend");
const resend = new Resend(process.env.RESEND_API_KEY);

const WORD_LIST = [
  "apple",
  "banana",
  "orange",
  "grape",
  "mango",
  "peach",
  "plum",
  "kiwi",
  "melon",
  "berry",
  "cherry",
  "lemon",
  "lime",
  "fig",
  "date",
  "ocean",
  "river",
  "mountain",
  "forest",
  "desert",
  "cloud",
  "rain",
  "snow",
  "wind",
  "storm",
  "star",
  "moon",
  "sun",
  "planet",
  "galaxy",
  "lion",
  "tiger",
  "bear",
  "wolf",
  "fox",
  "deer",
  "eagle",
  "hawk",
  "owl",
  "dove",
  "fish",
  "shark",
  "whale",
  "dolphin",
  "seal",
  "ruby",
  "jade",
  "pearl",
  "opal",
  "coral",
  "gold",
  "silver",
  "bronze",
  "iron",
  "steel",
  "happy",
  "brave",
  "calm",
  "eager",
  "proud",
  "swift",
  "clever",
  "wise",
  "bold",
  "kind",
  "red",
  "blue",
  "green",
  "yellow",
  "purple",
  "white",
  "black",
  "gray",
  "brown",
  "pink",
  "run",
  "jump",
  "swim",
  "fly",
  "walk",
  "dance",
  "sing",
  "read",
  "write",
  "draw",
  "play",
  "work",
  "sleep",
  "dream",
  "wake",
];
// Store OTPs temporarily — keyed by EMAIL (in production, use Redis)
const otpStore = new Map();

// Register User (without OTP verification)
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, phone and password are required" });
    }

    // Check password length
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email or phone" });
    }

    // Removed redundant hashing. The User model handles this in the pre('save') hook.
    // const hashedPassword = await bcrypt.hash(password, 10);

    // Parse address
    const parsedAddress =
      typeof address === "string"
        ? { street: address, city: "", state: "", pincode: "" }
        : address;

    // Create user
    const user = new User({
      name,
      email,
      phone,
      password, // Use plain password, Model handles hashing
      address: parsedAddress,
      role: "user",
    });

    await user.save();

    // Create token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Send OTP to email
exports.sendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "Valid email address required" });
    }

    // Generate 6 random words
    const words = Array.from(
      { length: 6 },
      () => WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)],
    ).join(" ");

    // Store OTP keyed by email (expires in 5 minutes)
    otpStore.set(email, {
      otp: words,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    // Always log to terminal for debugging
    console.log(`Secret Words for ${email}: ${words}`);

    res.json({
      message: `Secret words generated successfully.`,
      fallbackOtp: words,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Verify OTP & Login
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    // Check if OTP exists
    const storedOTP = otpStore.get(phone);
    if (!storedOTP) {
      return res.status(400).json({ message: "OTP not found or expired" });
    }

    // Check if OTP is expired
    if (Date.now() > storedOTP.expiresAt) {
      otpStore.delete(phone);
      return res.status(400).json({ message: "OTP expired" });
    }

    // Verify OTP
    if (storedOTP.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Find user
    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete OTP
    otpStore.delete(phone);

    // Create token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get User Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password")
      .populate({
        path: "orders",
        options: { sort: { createdAt: -1 } },
        populate: { path: "products.product", select: "name price images" },
      })
      .populate("wishlist");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update User Profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { name, email, phone, address },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Toggle Wishlist Item
exports.toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: "Product ID required" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const index = user.wishlist.indexOf(productId);
    if (index > -1) {
      // Remove from wishlist
      user.wishlist.splice(index, 1);
    } else {
      // Add to wishlist
      user.wishlist.push(productId);
    }

    await user.save();

    // Populate before returning
    await user.populate("wishlist");

    res.json({
      message: index > -1 ? "Removed from wishlist" : "Added to wishlist",
      wishlist: user.wishlist,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Login with Phone & Password
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res
        .status(400)
        .json({ message: "Phone and password are required" });
    }

    // Find user by phone
    const user = await User.findOne({ phone });
    if (!user) {
      return res
        .status(400)
        .json({ message: "No account found with this phone number" });
    }

    // Verify password using User model method
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    // Create token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// [DEVELOPMENT ONLY] Get test OTP for a phone number
exports.getTestOTP = (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({ message: "Not available in production" });
  }

  const { phone } = req.query;
  if (!phone) {
    return res.status(400).json({ message: "Phone number required" });
  }

  const otpData = getTestOTP(phone);
  if (!otpData) {
    return res
      .status(404)
      .json({ message: "No OTP found for this phone. Request OTP first." });
  }

  res.json({
    phone,
    otp: otpData.otp,
    expiresAt: new Date(otpData.expiresAt),
  });
};

// ─── Forgot Password: Generate OTP and send via Resend ──────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "Valid email address required" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "No account found with this email address" });
    }

    // Generate a secure 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const storeKey = `reset:${email}`;
    otpStore.set(storeKey, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    });

    console.log(`[ForgotPassword] OTP for ${email}: ${otp}`);

    // Send OTP via Resend
    try {
      await resend.emails.send({
        from: "Gwen Beauty <onboarding@resend.dev>",
        to: [email],
        subject: "Your Password Reset OTP — Gwen Beauty",
        html: `
          <div style="font-family: 'Nunito', Arial, sans-serif; max-width: 480px; margin: auto; padding: 32px; border: 1px solid #e8e2df; border-radius: 8px; background: #faf9f6; color: #1a1a1a;">
            <h2 style="font-size: 1.6rem; margin-bottom: 0.4rem; font-weight: 700;">Gwen Beauty</h2>
            <p style="color: #666; font-size: 0.85rem; margin-bottom: 2rem; letter-spacing: 1px; text-transform: uppercase;">Password Reset</p>
            <p style="margin-bottom: 1rem;">Hi <strong>${user.name}</strong>,</p>
            <p style="margin-bottom: 1.5rem; color: #444;">Use the OTP below to reset your password. It expires in <strong>5 minutes</strong>.</p>
            <div style="text-align: center; margin: 2rem 0;">
              <span style="font-size: 2.5rem; font-weight: 700; letter-spacing: 10px; color: #8b5e6b; background: #f5ede9; padding: 1rem 2rem; border-radius: 8px; display: inline-block;">${otp}</span>
            </div>
            <p style="font-size: 0.78rem; color: #999; text-align: center; margin-top: 2rem;">If you did not request this, please ignore this email. Your account remains secure.</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error("[Resend] Email send failed:", emailErr.message);
      // Don't fail the request — the OTP is still stored
    }

    res.json({ message: "OTP sent to your registered email address." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─── Reset Password: Verify OTP then set new password ───────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res
        .status(400)
        .json({ message: "Email, OTP and new password are required" });
    }
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // Verify OTP
    const storeKey = `reset:${email}`;
    const stored = otpStore.get(storeKey);
    if (!stored) {
      return res.status(400).json({ message: "OTP not found or expired. Please request a new one." });
    }
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(storeKey);
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }
    if (stored.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP. Please try again." });
    }

    // OTP valid — consume it
    otpStore.delete(storeKey);

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hash new password and update
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate(
      { email },
      { password: hashedPassword },
      { new: true },
    );

    res.json({ message: "Password reset successfully. Please sign in." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
