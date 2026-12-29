import { Controller, Get, Param, ParseUUIDPipe } from "@nestjs/common";
import { ApiBadRequestResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { PlanResponseDto } from "../dtos/planresponse.dto";
import { PlansService } from "../services/plan.service";

@Controller({
    path: "plans",
    version: "1"
})
@ApiTags('Plans')
export class PlanController {
    constructor(private readonly plansService: PlansService) { }

    @Get()
    @ApiOperation({ summary: 'List all plans with their benefits' })
    @ApiOkResponse({ type: [PlanResponseDto] })
    findAll(): Promise<PlanResponseDto[]> {
        return this.plansService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get one plan by ID' })
    @ApiOkResponse({ type: PlanResponseDto })
    @ApiBadRequestResponse({ description: 'ID is not a valid UUID' })
    @ApiNotFoundResponse({ description: 'Plan not found' })
    findOne(@Param('id', ParseUUIDPipe) id: string): Promise<PlanResponseDto> {
        return this.plansService.findOne(id);
    }
}