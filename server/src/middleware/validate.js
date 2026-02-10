export function validate(schema, location = "body") {
  return (req, res, next) => {
    try {
      const result = schema.parse(req[location]);
      req[location] = result;
      return next();
    } catch (error) {
      return res.status(400).json({ message: "Validation failed", errors: error.errors });
    }
  };
}
