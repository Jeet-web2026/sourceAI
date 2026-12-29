import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Plans } from "../model/plan.entity";
import { PlanResponseDto } from "../dtos/planresponse.dto";

@Injectable()
export class PlansService {
    constructor(
        @InjectRepository(Plans) private readonly planRepo: Repository<Plans>,
    ) { }

    async findAll() {
        const plans = await this.planRepo.find({
            relations: { features: true },
            order: { sortOrder: 'ASC', features: { sortOrder: 'ASC' } },
        });
        return plans.map(PlanResponseDto.fromEntity);
    }

    async findOne(id: string) {
        const plan = await this.planRepo.findOne({
            where: { id },
            relations: { features: true },
            order: { features: { sortOrder: 'ASC' } },
        });
        if (!plan) throw new NotFoundException('Plan not found');
        return PlanResponseDto.fromEntity(plan);
    }
}