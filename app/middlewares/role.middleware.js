const User = require("../models/user.model");
const Role = require("../models/role.model");
const { errorResponse } = require("../utils/responseHelper");

const requireRole = (roleName) => {
  return async (req, res, next) => {
    try {

      const user = await User.findById(req.user.userId);
      if (!user) {
        return errorResponse(res, "User not found.", 404);
      }

      const role = await Role.findById(user.role);
      if (!role) {
        return errorResponse(res, "User role not found.", 403);
      }

      if (role.name !== roleName) {
        return errorResponse(
          res,
          `Access denied. Requires '${roleName}' role.`,
          403
        );
      }

      next();
    } catch (error) {
      return errorResponse(res, "Role verification failed.", 500);
    }
  };
};

module.exports = requireRole;
