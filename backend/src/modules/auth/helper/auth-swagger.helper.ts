import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiExtraModels,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiResponseOptions,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { ApiResponseDto } from '../../../common/dto/api-response.dto';

const fieldErrorsSchema = {
  type: 'object',
  additionalProperties: {
    type: 'array',
    items: { type: 'string' },
  },
  nullable: true,
};

export const ApiEnvelopeOkResponse = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
  options?: Omit<ApiResponseOptions, 'schema'>,
) =>
  applyDecorators(
    ApiExtraModels(ApiResponseDto, dataDto),
    ApiOkResponse({
      ...options,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiResponseDto) },
          {
            properties: {
              success: { type: 'boolean', example: true },
              statusCode: { type: 'number', example: 200 },
              data: { $ref: getSchemaPath(dataDto), nullable: true },
              errors: { ...fieldErrorsSchema, example: null },
              timestamp: {
                type: 'string',
                example: '2026-12-05T04:49:00.000Z',
              },
            },
          },
        ],
      },
    }),
  );

export const ApiEmptyEnvelopeOkResponse = (
  options?: Omit<ApiResponseOptions, 'schema'>,
) =>
  applyDecorators(
    ApiExtraModels(ApiResponseDto),
    ApiOkResponse({
      ...options,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiResponseDto) },
          {
            properties: {
              success: { type: 'boolean', example: true },
              statusCode: { type: 'number', example: 200 },
              data: { type: 'object', nullable: true, example: null },
              errors: { ...fieldErrorsSchema, example: null },
              timestamp: {
                type: 'string',
                example: '2026-12-05T04:49:00.000Z',
              },
            },
          },
        ],
      },
    }),
  );

const errorEnvelopeSchema = (
  statusCode: number,
  message: string,
  errorsExample: Record<string, string[]> | null = null,
) => ({
  allOf: [
    { $ref: getSchemaPath(ApiResponseDto) },
    {
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: statusCode },
        message: { type: 'string', example: message },
        data: { type: 'object', nullable: true, example: null },
        errors: {
          ...fieldErrorsSchema,
          example: errorsExample,
        },
        timestamp: { type: 'string', example: '2026-12-05T04:49:00.000Z' },
      },
    },
  ],
});

export const ApiStandardErrorResponses = () =>
  applyDecorators(
    ApiExtraModels(ApiResponseDto),
    ApiBadRequestResponse({
      description: 'Bad request or validation error',
      schema: errorEnvelopeSchema(400, 'Validation failed', {
        email: ['email must be an email'],
      }),
    }),
    ApiUnauthorizedResponse({
      description: 'Unauthorized',
      schema: errorEnvelopeSchema(401, 'Invalid credentials', null),
    }),
    ApiInternalServerErrorResponse({
      description: 'Internal server error',
      schema: errorEnvelopeSchema(500, 'Internal server error', null),
    }),
  );
