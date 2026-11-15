import { ApiError } from '../utils/errors.js';

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || 'form';
        if (!errors[key]) errors[key] = issue.message;
      }
      return next(new ApiError(422, 'Please correct the highlighted fields.', errors));
    }
    req[source] = result.data;
    return next();
  };
}
