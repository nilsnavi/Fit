import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../interfaces/api-response.interface';

type ValidationFieldError = {
  field: string;
  errors: string[];
};

type ErrorResponseBody = {
  message?: string | string[];
  error?: string;
  errors?: ValidationFieldError[];
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, message, errors } = this.mapException(exception);
    const body: ApiErrorResponse = {
      success: false,
      error: {
        statusCode,
        message,
        errors,
      },
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(`${request.method} ${request.url}`, exception as Error);
    }

    response.status(statusCode).json(body);
  }

  private mapException(exception: unknown): {
    statusCode: number;
    message: string;
    errors?: ValidationFieldError[];
  } {
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        return {
          statusCode: HttpStatus.CONFLICT,
          message: 'Unique constraint violation',
        };
      }

      if (exception.code === 'P2025') {
        return {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Record not found',
        };
      }

      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Database request error',
      };
    }

    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: ValidationFieldError[] | undefined;

    if (isHttpException) {
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else {
        const body = exceptionResponse as ErrorResponseBody;

        if (Array.isArray(body.errors)) {
          errors = body.errors;
        }

        if (typeof body.message === 'string') {
          message = body.message;
        } else if (Array.isArray(body.message) && body.message.length > 0) {
          message = 'Request validation failed';
          errors = [
            {
              field: 'body',
              errors: body.message,
            },
          ];
        } else if (typeof body.error === 'string') {
          message = body.error;
        }
      }
    }

    return {
      statusCode,
      message,
      errors,
    };
  }
}
