import { DataSource } from 'typeorm';
import { Plans } from '../../modules/plans/model/plan.entity';
import dataSource from './data-source';
import { PlanFeature } from '../../modules/plans/model/plan-feature.entity';

const plans = [
  {
    code: 'free',
    planName: 'Free',
    description: 'Get started',
    planPrice: 0,
    credits: 300,
    currency: 'INR',
    razorpayPlanId: 'plan_2027',
    validityDays: null,
    isRecommended: false,
    sortOrder: 1,
    features: [
      'Limited document uploads',
      'Ask questions in plain English',
      'Answers with sources',
      '1 user',
    ],
  },
  {
    code: 'pro',
    planName: 'Pro',
    description: 'For regular users',
    planPrice: 9000,
    credits: 1000,
    razorpayPlanId: 'plan_2028',
    currency: 'INR',
    validityDays: 30,
    isRecommended: true,
    sortOrder: 2,
    features: [
      'Everything in Free',
      'Higher upload limits',
      'Compare with earlier documents',
      'Risk highlights and reports',
      'Priority support',
    ],
  },
  {
    code: 'enterprise',
    planName: 'Enterprise',
    description: 'For teams',
    planPrice: null,
    credits: 0,
    razorpayPlanId: 'plan_2029',
    currency: 'INR',
    validityDays: null,
    isRecommended: false,
    sortOrder: 3,
    features: [
      'Everything in Pro',
      'Team workspaces and roles',
      'Custom usage limits',
      'Security review support',
      'Dedicated onboarding',
    ],
  },
];

async function seedPlans(source: DataSource) {
  await source.transaction(async (manager) => {
    for (const { features, ...plan } of plans) {
      await manager.upsert(Plans, plan, ['code']);
      const { id: planId } = await manager.findOneByOrFail(Plans, {
        code: plan.code,
      });

      await manager.delete(PlanFeature, { planId });
      await manager.insert(
        PlanFeature,
        features.map((title, index) => ({
          planId,
          title,
          sortOrder: index + 1,
        })),
      );
    }
  });
}

async function main() {
  await dataSource.initialize();
  try {
    await seedPlans(dataSource);
    console.log('Plans seeded');
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
