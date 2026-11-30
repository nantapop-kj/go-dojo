export class HttpError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (message: string, details?: unknown): HttpError => {
  return new HttpError(400, message, details);
};

export const notFound = (message: string = 'Not found'): HttpError => {
  return new HttpError(404, message);
};

export const unprocessable = (message: string): HttpError => {
  return new HttpError(422, message);
};
