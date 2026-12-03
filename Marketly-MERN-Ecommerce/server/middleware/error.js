export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not found: ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = err.status || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message;
  if (err.name === 'CastError') {
    status = 404;
    message = 'Resource not found';
  }
  if (err.code === 11000) {
    status = 400;
    message = 'A record with those details already exists';
  }
  if (err.name === 'ValidationError') status = 400;
  if (status >= 500) {
    console.error(err);
    message = 'An internal server error occurred';
  }
  res.status(status).json({
    message,
  });
};
