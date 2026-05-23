import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with initial challenges...');

  // Clear existing challenges
  await prisma.challenge.deleteMany({});

  // Create Git challenges
  const challenge1 = await prisma.challenge.create({
    data: {
      title: 'Git Basics: Create and Commit',
      description: 'Learn how to create commits and manage branches in Git.',
      difficulty: 'EASY',
      capabilities: JSON.stringify(['GIT']),
      starterConfig: JSON.stringify({
        initialCommits: ['Initial commit'],
      }),
      evaluationRules: JSON.stringify({
        requiredBranches: ['main'],
        requiredCommits: ['Create new file', 'Update content'],
      }),
    },
  });

  const challenge2 = await prisma.challenge.create({
    data: {
      title: 'Git Merging: Combine Branches',
      description: 'Master the art of merging branches in Git.',
      difficulty: 'MEDIUM',
      capabilities: JSON.stringify(['GIT']),
      starterConfig: JSON.stringify({
        initialCommits: ['Initial commit'],
      }),
      evaluationRules: JSON.stringify({
        requiredBranches: ['main', 'feature'],
        requiredMerges: [{ source: 'feature', target: 'main' }],
      }),
    },
  });

  const challenge3 = await prisma.challenge.create({
    data: {
      title: 'Git Rebasing: Rewrite History',
      description: 'Learn advanced Git rebasing techniques.',
      difficulty: 'HARD',
      capabilities: JSON.stringify(['GIT']),
      starterConfig: JSON.stringify({
        initialCommits: ['Initial commit', 'Feature work', 'More changes'],
      }),
      evaluationRules: JSON.stringify({
        requiredBranches: ['main'],
        requiredCommits: ['Rebased work'],
      }),
    },
  });

  console.log('Seed complete!');
  console.log(`Created ${3} challenges`);
  console.log(`Challenge 1: ${challenge1.id}`);
  console.log(`Challenge 2: ${challenge2.id}`);
  console.log(`Challenge 3: ${challenge3.id}`);

  await prisma.$disconnect();
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  });
