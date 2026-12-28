const isAdmin = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.redirect("/login");
    }

    if (req.user.role !== "admin") {
        return res.status(403).send("Access denied");
    }

    next();
};

module.exports = isAdmin;