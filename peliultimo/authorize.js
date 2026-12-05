export function authorizeModification(req, res, next) {
  const isParent = req.user.role === "parent";
  const isChild = req.user.role === "child";
  const isOwnWatchlist = String(req.params.userId) === String(req.user.id);

  if (!isParent && (!isChild || !isOwnWatchlist)) {
    return res.status(403).json({ error: "Access denied" });
  }

  next();
}