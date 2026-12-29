import type { AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { GameService } from './game.service';
import { AnswerDto } from './dto/answer.dto';
export declare class GameController {
    private readonly gameService;
    constructor(gameService: GameService);
    startSession(req: AuthenticatedRequest): Promise<import("./game.service").StartSessionResponse>;
    submitAnswer(id: string, req: AuthenticatedRequest, dto: AnswerDto): Promise<import("./game.service").SubmitAnswerResponse>;
}
