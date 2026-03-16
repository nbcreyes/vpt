export function normalizeError(err) {
  return {
    message: err?.message ?? "Something went wrong",
    fields: err?.fields ?? null,
    status: err?.status ?? null,
  };
}

export function getFieldError(fields, fieldName) {
  if (!fields) return null;
  return fields.find((f) => f.field === fieldName)?.message ?? null;
}