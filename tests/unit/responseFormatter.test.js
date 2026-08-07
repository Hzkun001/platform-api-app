const { successResponse, errorResponse } = require('../../src/utils/responseFormatter');

describe('Response Formatter Utility', () => {
  let res;

  beforeEach(() => {
    res = {
      statusCode: 200,
      locals: {
        cached: false,
        requestId: 'req_test123',
        startTime: Date.now() - 50,
      },
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockImplementation((payload) => payload),
    };
  });

  it('should format success response correctly', () => {
    const data = { city: 'Jakarta', temp: 30 };
    const payload = successResponse(res, data, 'Cuaca diambil');

    expect(res.status).toHaveBeenCalledWith(200);
    expect(payload.success).toBe(true);
    expect(payload.code).toBe(200);
    expect(payload.message).toBe('Cuaca diambil');
    expect(payload.data).toEqual(data);
    expect(payload.meta.request_id).toBe('req_test123');
  });

  it('should format error response correctly', () => {
    const payload = errorResponse(res, 401, 'Unauthorized access', 'UNAUTHORIZED');

    expect(res.status).toHaveBeenCalledWith(401);
    expect(payload.success).toBe(false);
    expect(payload.code).toBe(401);
    expect(payload.message).toBe('Unauthorized access');
    expect(payload.error.type).toBe('UNAUTHORIZED');
  });
});
