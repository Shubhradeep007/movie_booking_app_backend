require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Role = require("./app/models/role.model");
const User = require("./app/models/user.model");

const seedDatabase = async () => {
  try {

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB for seeding...");

    console.log("\n📌 Seeding roles...");

    const roles = ["user", "admin"];
    const roleDocuments = {};

    for (const roleName of roles) {

      const role = await Role.findOneAndUpdate(
        { name: roleName },
        { name: roleName },
        { upsert: true, new: true }
      );
      roleDocuments[roleName] = role;
      console.log(`   ✔ Role '${roleName}' seeded (ID: ${role._id})`);
    }

    console.log("\n👤 Seeding admin user...");

    const adminEmail = "admin@gmail.com";
    const adminPassword = "Admin@123";

    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log(`   ℹ Admin user already exists: ${adminEmail}`);
    } else {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);

      const adminUser = await User.create({
        name: "Super Admin",
        email: adminEmail,
        password: hashedPassword,
        role: roleDocuments["admin"]._id,
        isVerified: true,
        verificationToken: null,
      });

      console.log(`   ✔ Admin user created:`);
      console.log(`      Email:    ${adminUser.email}`);
      console.log(`      Password: ${adminPassword} (hashed in DB)`);
      console.log(`      Role:     admin`);
      console.log(`      Verified: ${adminUser.isVerified}`);
    }

    console.log("\n🎬 Database seeding completed successfully!");
    console.log("─".repeat(50));
    console.log("  Roles created:  user, admin");
    console.log("  Admin email:    admin@ticketapp.com");
    console.log("  Admin password: Admin@123");
    console.log("─".repeat(50));
    console.log(
      "\n📌 Login at: POST /api/auth/login with the admin credentials above.\n"
    );
  } catch (error) {
    console.error("❌ Seeding failed:", error);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 MongoDB connection closed.");
    process.exit(0);
  }
};

seedDatabase();
