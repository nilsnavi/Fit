import { Body, Controller, Delete, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { OperationResultDto } from '../common/dto/operation-result.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  ApiDefaultErrorResponses,
  ApiSuccessResponse,
} from '../common/swagger/api-response.decorators';
import { CreateSetDto } from './dto/create-set.dto';
import { SetResponseDto } from './dto/set-response.dto';
import { SetsService } from './sets.service';

@ApiTags('Sets')
@ApiBearerAuth('access-token')
@ApiDefaultErrorResponses()
@Controller('sets')
@UseGuards(JwtAuthGuard)
export class SetsController {
  constructor(private readonly setsService: SetsService) {}

  @ApiOperation({ summary: 'Create set in workout exercise' })
  @ApiSuccessResponse(SetResponseDto)
  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateSetDto) {
    return this.setsService.create(user.id, dto);
  }

  @ApiOperation({ summary: 'Delete set by id' })
  @ApiParam({
    name: 'id',
    description: 'Set ID',
    format: 'uuid',
  })
  @ApiSuccessResponse(OperationResultDto)
  @Delete(':id')
  delete(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.setsService.delete(user.id, id);
  }
}
