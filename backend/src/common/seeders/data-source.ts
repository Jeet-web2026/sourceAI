import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Plans } from '../../modules/plans/model/plan.entity';
import { PlanFeature } from '../../modules/plans/model/plan-feature.entity';

config({ path: '.env.development' });

export default new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    entities: [Plans, PlanFeature],
    synchronize: false,
});