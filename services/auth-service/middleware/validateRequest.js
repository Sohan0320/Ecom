
const validateRequest = (validationFunction) => {
  return (req, res, next) => {
    const { error, value } = validationFunction(req.body);

    if (error) return next(error);

    req.body = value;
    next();
  };
};

module.exports = validateRequest;