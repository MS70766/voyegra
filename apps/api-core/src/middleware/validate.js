export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: 'Invalid input data',
        details: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)
      });
    }
    req.validatedBody = result.data;
    next();
  };
}