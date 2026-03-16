import { validationResult } from "express-validator";

/**
 * Drop this at the end of any route's validator array.
 * If express-validator found errors, responds 422 with:
 *   { error: "Validation failed", fields: [{ field, message }] }
 * Otherwise calls next() and the controller runs.
 */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const fields = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return res.status(422).json({ error: "Validation failed", fields });
  }
  next();
}