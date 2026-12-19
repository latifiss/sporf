const { randomUUID } = require('crypto');

module.exports = function requestContext(req, res, next) {
  const incomingId = req.get('x-request-id');
  const requestId = incomingId && /^[a-zA-Z0-9._-]{1,128}$/.test(incomingId)
    ? incomingId
    : randomUUID();

  req.id = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
};
