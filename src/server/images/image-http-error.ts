export class ImageHttpError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ImageHttpError";
    this.status = status;
    this.code = code;
  }
}
