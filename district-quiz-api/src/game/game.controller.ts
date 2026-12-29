import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { UserThrottlerGuard } from './user-throttler.guard';
import { GameService } from './game.service';
import { AnswerDto } from './dto/answer.dto';

@ApiTags('game')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, UserThrottlerGuard)
@Controller('game/sessions')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post()
  startSession(@Req() req: AuthenticatedRequest) {
    return this.gameService.startSession(req.user.userId);
  }

  @Post(':id/answers')
  @HttpCode(HttpStatus.OK)
  submitAnswer(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
    @Body() dto: AnswerDto,
  ) {
    return this.gameService.submitAnswer(id, req.user.userId, dto);
  }
}