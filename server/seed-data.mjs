import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const seedData = async () => {
  try {
    console.log('🌱 Seeding database with demo data...');

    // Get or create a demo user (using a fixed ID for demo purposes)
    const userId = 1;

    // Create demo cases
    const cases = [
      {
        caseNumber: 'CASE-2024-001',
        title: 'Financial Fraud Investigation',
        description: 'Investigation into suspected embezzlement at TechCorp Industries',
        status: 'active',
        priority: 'high',
        location: 'San Francisco, CA',
        tags: JSON.stringify(['fraud', 'financial', 'embezzlement']),
        createdBy: userId,
      },
      {
        caseNumber: 'CASE-2024-002',
        title: 'Data Breach Analysis',
        description: 'Security incident involving unauthorized access to customer database',
        status: 'active',
        priority: 'critical',
        location: 'New York, NY',
        tags: JSON.stringify(['cybercrime', 'data-breach', 'security']),
        createdBy: userId,
      },
      {
        caseNumber: 'CASE-2024-003',
        title: 'Document Forgery Case',
        description: 'Investigation into forged legal documents in real estate transaction',
        status: 'open',
        priority: 'medium',
        location: 'Los Angeles, CA',
        tags: JSON.stringify(['forgery', 'documents', 'fraud']),
        createdBy: userId,
      },
      {
        caseNumber: 'CASE-2024-004',
        title: 'Intellectual Property Theft',
        description: 'Trade secrets stolen and sold to competitor',
        status: 'active',
        priority: 'high',
        location: 'Seattle, WA',
        tags: JSON.stringify(['ip-theft', 'corporate-espionage', 'trade-secrets']),
        createdBy: userId,
      },
      {
        caseNumber: 'CASE-2024-005',
        title: 'Identity Theft Ring',
        description: 'Coordinated identity theft affecting multiple victims',
        status: 'active',
        priority: 'high',
        location: 'Chicago, IL',
        tags: JSON.stringify(['identity-theft', 'fraud', 'organized-crime']),
        createdBy: userId,
      },
    ];

    // Insert cases
    for (const caseData of cases) {
      await connection.execute(
        `INSERT INTO cases (caseNumber, title, description, status, priority, location, tags, createdBy, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          caseData.caseNumber,
          caseData.title,
          caseData.description,
          caseData.status,
          caseData.priority,
          caseData.location,
          caseData.tags,
          caseData.createdBy,
        ]
      );
    }

    console.log('✅ Created 5 demo cases');

    // Get inserted case IDs
    const [insertedCases] = await connection.execute('SELECT id FROM cases ORDER BY id DESC LIMIT 5');
    const caseIds = insertedCases.reverse().map(c => c.id);

    // Create demo evidence for each case
    const evidenceTemplates = [
      {
        title: 'Email Communication',
        description: 'Suspicious email chain discussing fund transfers',
        type: 'document',
        tags: ['communication', 'evidence'],
        isCritical: true,
      },
      {
        title: 'Bank Statement',
        description: 'Transaction records showing irregular patterns',
        type: 'document',
        tags: ['financial', 'records'],
        isCritical: false,
      },
      {
        title: 'Security Footage',
        description: 'Video recording from office premises',
        type: 'video',
        tags: ['surveillance', 'visual'],
        isCritical: true,
      },
      {
        title: 'Witness Statement',
        description: 'Recorded interview with key witness',
        type: 'audio',
        tags: ['witness', 'testimony'],
        isCritical: false,
      },
      {
        title: 'Physical Evidence Photo',
        description: 'Photograph of recovered physical evidence',
        type: 'image',
        tags: ['physical', 'photo'],
        isCritical: false,
      },
      {
        title: 'Digital Forensics Report',
        description: 'Analysis of digital artifacts and metadata',
        type: 'document',
        tags: ['digital', 'forensics'],
        isCritical: true,
      },
    ];

    for (const caseId of caseIds) {
      for (let i = 0; i < 3; i++) {
        const template = evidenceTemplates[i % evidenceTemplates.length];
        await connection.execute(
          `INSERT INTO evidence (caseId, title, description, type, tags, isCritical, uploadedBy, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            caseId,
            `${template.title} #${i + 1}`,
            template.description,
            template.type,
            JSON.stringify(template.tags),
            template.isCritical,
            userId,
          ]
        );
      }
    }

    console.log('✅ Created 15 demo evidence items');

    // Create some demo analyses
    const [evidenceList] = await connection.execute('SELECT id FROM evidence LIMIT 10');
    for (const evidence of evidenceList) {
      const analysisResults = [
        'Critical pattern detected: Multiple unauthorized transactions identified. Recommend immediate investigation.',
        'Preliminary analysis shows 87% confidence match with known fraud signatures.',
        'Evidence supports hypothesis of coordinated activity. Further investigation recommended.',
        'Digital forensics indicate file modification timestamps consistent with suspected timeframe.',
        'Witness testimony corroborates documentary evidence. High credibility assessment.',
      ];

      for (let i = 0; i < 2; i++) {
        const analysisType = ['summary', 'extraction', 'classification', 'similarity'][i];
        const result = analysisResults[Math.floor(Math.random() * analysisResults.length)];
        const isHighPriority = Math.random() > 0.6;

        await connection.execute(
          `INSERT INTO evidenceAnalysis (evidenceId, analysisType, result, confidence, isHighPriority, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
          [evidence.id, analysisType, result, '0.85', isHighPriority]
        );
      }
    }

    console.log('✅ Created 20 demo analyses');

    // Create some demo case matches
    for (let i = 0; i < caseIds.length - 1; i++) {
      const sourceId = caseIds[i];
      const targetId = caseIds[i + 1];
      const matchScore = (60 + Math.random() * 30).toFixed(2);

      await connection.execute(
        `INSERT INTO caseMatches (sourceCaseId, targetCaseId, matchScore, matchReason, createdAt)
         VALUES (?, ?, ?, ?, NOW())`,
        [
          sourceId,
          targetId,
          matchScore,
          'Matched on similar fraud patterns and geographic indicators',
        ]
      );
    }

    console.log('✅ Created 4 demo case matches');

    console.log('🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
};

seedData();
