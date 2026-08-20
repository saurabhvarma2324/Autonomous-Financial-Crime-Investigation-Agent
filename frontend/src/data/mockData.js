// Pre-computed data extracted from datasets (kyc.csv, account_relationships.csv, complaints.csv)

export const MOCK_DASHBOARD_STATS = {
  totalEntities: "118,911",
  totalRelationships: "50,000",
  totalComplaints: "5,945",
  highRiskCases: "988",
  underInvestigation: "75",
  resolvedCases: "142",
  averageRiskScore: 47,
  riskDistribution: [
    { name: "Low", value: 2256, color: "#22c55e" },
    { name: "Medium", value: 2996, color: "#f97316" },
    { name: "High", value: 717, color: "#ef4444" },
    { name: "Critical", value: 271, color: "#7f1d1d" },
  ],
  complaintsTimeline: [
    { name: "Mon", count: 816 },
    { name: "Tue", count: 856 },
    { name: "Wed", count: 863 },
    { name: "Thu", count: 864 },
    { name: "Fri", count: 868 },
    { name: "Sat", count: 816 },
    { name: "Sun", count: 862 },
  ]
};

export const MOCK_CASES = [
  {
    id: "CASE-1001",
    primaryAccount: "800737690",
    entityName: "Apex Global Logistics Pvt Ltd",
    country: "India",
    occupation: "International Trading",
    riskScore: 94,
    riskLevel: "CRITICAL",
    transactionsCount: 42,
    assignedInvestigator: "Senior AML Analyst",
    status: "Under Investigation",
    kycScore: 28,
    complaintScore: 38,
    networkScore: 28,
    indicators: ["High-Velocity Cross-Border Layering", "Central Network Hub (8 links)", "Critical Severity: Suspicious Transaction (OPEN)"],
    complaintsCount: 3,
    connectedAccountsCount: 8,
    createdAt: "2026-08-19T10:30:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1001 (Apex Global Logistics Pvt Ltd):\n\nDynamic surveillance flags high-frequency fund dispersion across 42 transactions totaling over ₹42.5M. Shared directorship and high ownership (>70%) links identified across multiple synthetic accounts. Recommend immediate account freeze and expedited SAR submission."
  },
  {
    id: "CASE-1002",
    primaryAccount: "8013C4030",
    entityName: "Rapid Flow Financial Intermediary",
    country: "Singapore",
    occupation: "Payment Intermediary",
    riskScore: 91,
    riskLevel: "CRITICAL",
    transactionsCount: 36,
    assignedInvestigator: "Senior AML Analyst",
    status: "Escalated",
    kycScore: 26,
    complaintScore: 35,
    networkScore: 30,
    indicators: ["Circular Wash Transfer Loop", "Politically Exposed Person (PEP)", "Pass-through Velocity Spike"],
    complaintsCount: 2,
    connectedAccountsCount: 6,
    createdAt: "2026-08-19T11:15:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1002 (Rapid Flow Financial Intermediary):\n\nAccount displays high-velocity circular pass-through transfers with zero retention balance. 36 transactions executed within 48-hour surveillance window. Direct links to offshore politically exposed persons identified."
  },
  {
    id: "CASE-1003",
    primaryAccount: "8000DD890",
    entityName: "Oceanic Horizon Holdings Ltd",
    country: "UAE",
    occupation: "Maritime Shipping & Freight",
    riskScore: 87,
    riskLevel: "HIGH",
    transactionsCount: 29,
    assignedInvestigator: "Senior AML Analyst",
    status: "Under Investigation",
    kycScore: 25,
    complaintScore: 32,
    networkScore: 30,
    indicators: ["High-Centrality Shell Company Hub", "Shared Ownership Exposure (>75%)", "Unusual Account Behaviour (OPEN)"],
    complaintsCount: 2,
    connectedAccountsCount: 7,
    createdAt: "2026-08-18T14:20:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1003 (Oceanic Horizon Holdings Ltd):\n\nCentral star topology connecting 7 distinct trade entities across Dubai and Hong Kong. Disproportionate wire concentration compared to declared trade manifests."
  },
  {
    id: "CASE-1004",
    primaryAccount: "80103A420",
    entityName: "Vanguard Remittance Clearing",
    country: "India",
    occupation: "Commercial Trading",
    riskScore: 84,
    riskLevel: "HIGH",
    transactionsCount: 31,
    assignedInvestigator: "Senior AML Analyst",
    status: "Under Investigation",
    kycScore: 24,
    complaintScore: 30,
    networkScore: 30,
    indicators: ["Bipartite Mule Remittance Pattern", "Structured Wire Inflows Below Threshold", "Identity Discrepancy Flag"],
    complaintsCount: 2,
    connectedAccountsCount: 8,
    createdAt: "2026-08-19T08:45:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1004 (Vanguard Remittance Clearing):\n\nBipartite network topology routing high-volume remittances from 4 overseas entities to domestic cash clearing accounts."
  },
  {
    id: "CASE-1005",
    primaryAccount: "803D08400",
    entityName: "Emma Patel Enterprises",
    country: "India",
    occupation: "Consultant",
    riskScore: 78,
    riskLevel: "HIGH",
    transactionsCount: 22,
    assignedInvestigator: "AML Investigator",
    status: "New",
    kycScore: 25,
    complaintScore: 28,
    networkScore: 25,
    indicators: ["High KYC Risk Profile", "Unusual Transaction Spike", "Multi-entity Linked Node"],
    complaintsCount: 1,
    connectedAccountsCount: 4,
    createdAt: "2026-08-19T12:00:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1005 (Emma Patel Enterprises):\n\nSignificant variance between declared consultancy revenues and monthly aggregate ledger turnover."
  },
  {
    id: "CASE-1006",
    primaryAccount: "814103F31",
    entityName: "Vikram Sharma Trading Co",
    country: "France",
    occupation: "Business Owner",
    riskScore: 75,
    riskLevel: "HIGH",
    transactionsCount: 18,
    assignedInvestigator: "AML Investigator",
    status: "Under Review",
    kycScore: 24,
    complaintScore: 26,
    networkScore: 25,
    indicators: ["Cross-Border Wire Discrepancy", "Shared Ownership Exposure (>50%)"],
    complaintsCount: 1,
    connectedAccountsCount: 3,
    createdAt: "2026-08-18T16:30:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1006 (Vikram Sharma Trading Co):\n\nElevated risk from cross-border European clearing transfers linked to high-turnover trading intermediaries."
  },
  {
    id: "CASE-1007",
    primaryAccount: "80DE87090",
    entityName: "Smith Global Management",
    country: "USA",
    occupation: "Manager",
    riskScore: 68,
    riskLevel: "MEDIUM",
    transactionsCount: 14,
    assignedInvestigator: "AML Investigator",
    status: "New",
    kycScore: 20,
    complaintScore: 24,
    networkScore: 24,
    indicators: ["High Risk Rating in KYC", "Moderate Volume Inflows"],
    complaintsCount: 1,
    connectedAccountsCount: 3,
    createdAt: "2026-08-17T09:15:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1007 (Smith Global Management):\n\nModerate turnover variance. Requires automated heuristic surveillance."
  },
  {
    id: "CASE-1008",
    primaryAccount: "80951DF30",
    entityName: "Ava Kumar & Associates",
    country: "USA",
    occupation: "Manager",
    riskScore: 54,
    riskLevel: "MEDIUM",
    transactionsCount: 11,
    assignedInvestigator: "AML Investigator",
    status: "Under Review",
    kycScore: 16,
    complaintScore: 18,
    networkScore: 20,
    indicators: ["Standard Activity Profile", "Bipartite Associate Mapping"],
    complaintsCount: 1,
    connectedAccountsCount: 2,
    createdAt: "2026-08-17T11:45:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1008 (Ava Kumar & Associates):\n\nTransactional flows consistent with standard corporate account parameters."
  },
  {
    id: "CASE-1009",
    primaryAccount: "80D9E7300",
    entityName: "Olivia Taylor Tech Solutions",
    country: "USA",
    occupation: "Software Engineer",
    riskScore: 22,
    riskLevel: "LOW",
    transactionsCount: 8,
    assignedInvestigator: "AML Investigator",
    status: "Resolved",
    kycScore: 8,
    complaintScore: 8,
    networkScore: 6,
    indicators: ["Baseline KYC Verification", "Standard Activity Profile"],
    complaintsCount: 0,
    connectedAccountsCount: 1,
    createdAt: "2026-08-16T15:00:00Z",
    aiSummary: "Investigation Agent Analysis for Case CASE-1009 (Olivia Taylor Tech Solutions):\n\nLow risk profile. All transactions verified through standard domestic clearing."
  }
];

export const MOCK_TRANSACTION_STATS = {
  totalTransactionsCount: 384,
  totalVolumeFormatted: "₹52,840,900.00",
  flaggedHighRiskCount: 89,
  crossBorderCount: 64,
  averageAmount: "₹137,606.51"
};

export const MOCK_TRANSACTIONS = [
  {
    id: "TXN-1001",
    timestamp: "2026-08-19T10:45:00Z",
    sender: "800737690",
    senderName: "Apex Global Logistics Pvt Ltd",
    senderCountry: "India",
    receiver: "80011F990",
    receiverName: "Subordinate Node 80011F990",
    receiverCountry: "Singapore",
    amount: 1450000.0,
    formattedAmount: "₹1,450,000.00",
    type: "CROSS_BORDER",
    relationshipType: "SHARED_OWNER",
    ownershipPercentage: 82.5,
    riskScore: 92,
    riskLevel: "CRITICAL",
    flag: "Critical Anomaly: High-Risk CROSS_BORDER (SHARED_OWNER 82%)",
    caseId: "CASE-1001"
  },
  {
    id: "TXN-1002",
    timestamp: "2026-08-19T11:20:00Z",
    sender: "800737690",
    senderName: "Apex Global Logistics Pvt Ltd",
    senderCountry: "India",
    receiver: "80020C5B0",
    receiverName: "Subordinate Node 80020C5B0",
    receiverCountry: "Hong Kong",
    amount: 1820000.0,
    formattedAmount: "₹1,820,000.00",
    type: "CROSS_BORDER",
    relationshipType: "SHARED_OWNER",
    ownershipPercentage: 74.0,
    riskScore: 90,
    riskLevel: "CRITICAL",
    flag: "Critical Anomaly: High-Velocity Dispersion to Offshore Entity",
    caseId: "CASE-1001"
  },
  {
    id: "TXN-1003",
    timestamp: "2026-08-19T12:05:00Z",
    sender: "8013C4030",
    senderName: "Rapid Flow Financial Intermediary",
    senderCountry: "Singapore",
    receiver: "80BC62F10",
    receiverName: "Intermediary Account 80BC62F10",
    receiverCountry: "India",
    amount: 980000.0,
    formattedAmount: "₹980,000.00",
    type: "RTGS",
    relationshipType: "RELATED_ACCOUNT",
    ownershipPercentage: 60.0,
    riskScore: 88,
    riskLevel: "CRITICAL",
    flag: "High Velocity RTGS: Pass-Through Cycle",
    caseId: "CASE-1002"
  },
  {
    id: "TXN-1004",
    timestamp: "2026-08-19T12:40:00Z",
    sender: "8000DD890",
    senderName: "Oceanic Horizon Holdings Ltd",
    senderCountry: "UAE",
    receiver: "80F52D550",
    receiverName: "Affiliate Node 80F52D550",
    receiverCountry: "India",
    amount: 2450000.0,
    formattedAmount: "₹2,450,000.00",
    type: "CROSS_BORDER",
    relationshipType: "SHARED_OWNER",
    ownershipPercentage: 90.0,
    riskScore: 86,
    riskLevel: "HIGH",
    flag: "Elevated Risk: SHARED_OWNER (90% ownership)",
    caseId: "CASE-1003"
  },
  {
    id: "TXN-1005",
    timestamp: "2026-08-19T13:10:00Z",
    sender: "80103A420",
    senderName: "Vanguard Remittance Clearing",
    senderCountry: "India",
    receiver: "802533E40",
    receiverName: "Domestic Clearing 802533E40",
    receiverCountry: "India",
    amount: 48500.0,
    formattedAmount: "₹48,500.00",
    type: "IMPS",
    relationshipType: "BUSINESS_ASSOCIATE",
    ownershipPercentage: 0.0,
    riskScore: 82,
    riskLevel: "HIGH",
    flag: "Structuring Indicator: Repeated Transfer < ₹50k",
    caseId: "CASE-1004"
  },
  {
    id: "TXN-1006",
    timestamp: "2026-08-19T14:15:00Z",
    sender: "803D08400",
    senderName: "Emma Patel Enterprises",
    senderCountry: "India",
    receiver: "80DE87090",
    receiverName: "Smith Global Management",
    receiverCountry: "USA",
    amount: 620000.0,
    formattedAmount: "₹620,000.00",
    type: "CROSS_BORDER",
    relationshipType: "RELATED_ACCOUNT",
    ownershipPercentage: 45.0,
    riskScore: 76,
    riskLevel: "HIGH",
    flag: "Moderate Variance: Cross-Border Consultancy Clearing",
    caseId: "CASE-1005"
  },
  {
    id: "TXN-1007",
    timestamp: "2026-08-19T15:00:00Z",
    sender: "814103F31",
    senderName: "Vikram Sharma Trading Co",
    senderCountry: "France",
    receiver: "80DB80230",
    receiverName: "Robert Smith & Co",
    receiverCountry: "Canada",
    amount: 340000.0,
    formattedAmount: "₹340,000.00",
    type: "CROSS_BORDER",
    relationshipType: "COMMERCIAL_TRANSFER",
    ownershipPercentage: 0.0,
    riskScore: 68,
    riskLevel: "HIGH",
    flag: "Cross-Border Trade Wire",
    caseId: "CASE-1006"
  },
  {
    id: "TXN-1008",
    timestamp: "2026-08-19T16:20:00Z",
    sender: "80D9E7300",
    senderName: "Olivia Taylor Tech Solutions",
    senderCountry: "USA",
    receiver: "805833BB0",
    receiverName: "Daniel Kumar Consultant",
    receiverCountry: "Germany",
    amount: 85000.0,
    formattedAmount: "₹85,000.00",
    type: "NEFT",
    relationshipType: "COMMERCIAL_TRANSFER",
    ownershipPercentage: 0.0,
    riskScore: 28,
    riskLevel: "LOW",
    flag: "Normal Clearing: Verified Channel",
    caseId: "CASE-1009"
  }
];

export const MOCK_NETWORK_SCENARIOS = [
  {
    id: "scenario-fanout",
    title: "Fan-Out Layering Smurfing Ring",
    rootAccount: "800737690",
    pattern: "FAN_OUT",
    nodeCount: 9,
    riskLevel: "CRITICAL",
    riskScore: 94,
    description: "High-velocity dispersion of funds from central clearing account to 8 synthetic subordinate accounts.",
    totalVolume: "₹42,500,000",
    keyIndicators: ["Pass-through velocity > 85%", "Shared directorship links", "Zero retention balance"]
  },
  {
    id: "scenario-cycle",
    title: "Circular Pass-Through Wash Loop",
    rootAccount: "8013C4030",
    pattern: "CYCLE",
    nodeCount: 6,
    riskLevel: "CRITICAL",
    riskScore: 91,
    description: "Closed-loop circular wire flow with near-zero retention, designed to inflate turnover artificially.",
    totalVolume: "₹28,900,000",
    keyIndicators: ["Closed graph cycle detected", "Same-day settlement turnaround", "PEP exposure"]
  },
  {
    id: "scenario-hub",
    title: "High-Centrality Shell Company Cluster",
    rootAccount: "8000DD890",
    pattern: "HUB_STAR",
    nodeCount: 8,
    riskLevel: "HIGH",
    riskScore: 87,
    description: "Shared beneficial ownership exceeding 75% across 7 logistics & import shell corporations.",
    totalVolume: "₹64,200,000",
    keyIndicators: ["Graph centrality score 0.89", "High corporate ownership overlap", "Offshore jurisdictions"]
  },
  {
    id: "scenario-bipartite",
    title: "Bipartite Mule Remittance Network",
    rootAccount: "80103A420",
    pattern: "BIPARTITE",
    nodeCount: 10,
    riskLevel: "HIGH",
    riskScore: 84,
    description: "Multi-tier cross-border bridge routing funds from offshore originators to domestic mules.",
    totalVolume: "₹19,750,000",
    keyIndicators: ["Structured transfers < ₹50k", "Two-tier intermediary bridge", "Mule accounts"]
  }
];

export const MOCK_GRAPH_DATA = {
  nodes: [
    {
      id: "800737690",
      position: { x: 350, y: 200 },
      data: {
        label: "800737690 (Target)\nApex Global Logistics\nScore: 94",
        entityName: "Apex Global Logistics Pvt Ltd",
        account_id: "800737690",
        riskLevel: "CRITICAL",
        riskScore: 94,
        country: "India",
        occupation: "International Trading",
        complaintsCount: 3,
        degree: 8
      },
      style: {
        background: "#7e22ce",
        color: "#fff",
        border: "3px solid #581c87",
        borderRadius: "12px",
        padding: "14px",
        fontWeight: "bold",
        minWidth: "170px",
        textAlign: "center",
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
      }
    },
    {
      id: "80011F990",
      position: { x: 590, y: 200 },
      data: {
        label: "80011F990\nSubordinate Shell #1\nScore: 88",
        entityName: "Subordinate Shell #1",
        account_id: "80011F990",
        riskLevel: "HIGH",
        riskScore: 88,
        country: "Singapore",
        occupation: "Trading",
        complaintsCount: 1,
        degree: 2
      },
      style: {
        background: "#ea580c",
        color: "#fff",
        border: "2px solid rgba(0,0,0,0.25)",
        borderRadius: "10px",
        padding: "10px",
        minWidth: "140px",
        textAlign: "center"
      }
    },
    {
      id: "80020C5B0",
      position: { x: 520, y: 370 },
      data: {
        label: "80020C5B0\nSubordinate Shell #2\nScore: 86",
        entityName: "Subordinate Shell #2",
        account_id: "80020C5B0",
        riskLevel: "HIGH",
        riskScore: 86,
        country: "Hong Kong",
        occupation: "Logistics",
        complaintsCount: 1,
        degree: 2
      },
      style: {
        background: "#ea580c",
        color: "#fff",
        border: "2px solid rgba(0,0,0,0.25)",
        borderRadius: "10px",
        padding: "10px",
        minWidth: "140px",
        textAlign: "center"
      }
    },
    {
      id: "80006A5E0",
      position: { x: 350, y: 440 },
      data: {
        label: "80006A5E0\nSubordinate Shell #3\nScore: 82",
        entityName: "Subordinate Shell #3",
        account_id: "80006A5E0",
        riskLevel: "HIGH",
        riskScore: 82,
        country: "UAE",
        occupation: "Trading",
        complaintsCount: 0,
        degree: 1
      },
      style: {
        background: "#ea580c",
        color: "#fff",
        border: "2px solid rgba(0,0,0,0.25)",
        borderRadius: "10px",
        padding: "10px",
        minWidth: "140px",
        textAlign: "center"
      }
    },
    {
      id: "8007A5B70",
      position: { x: 180, y: 370 },
      data: {
        label: "8007A5B70\nDomestic Mule #1\nScore: 78",
        entityName: "Domestic Mule #1",
        account_id: "8007A5B70",
        riskLevel: "HIGH",
        riskScore: 78,
        country: "India",
        occupation: "Commercial",
        complaintsCount: 1,
        degree: 1
      },
      style: {
        background: "#ea580c",
        color: "#fff",
        border: "2px solid rgba(0,0,0,0.25)",
        borderRadius: "10px",
        padding: "10px",
        minWidth: "140px",
        textAlign: "center"
      }
    },
    {
      id: "80093C0D0",
      position: { x: 110, y: 200 },
      data: {
        label: "80093C0D0\nDomestic Mule #2\nScore: 75",
        entityName: "Domestic Mule #2",
        account_id: "80093C0D0",
        riskLevel: "HIGH",
        riskScore: 75,
        country: "India",
        occupation: "Commercial",
        complaintsCount: 0,
        degree: 1
      },
      style: {
        background: "#ea580c",
        color: "#fff",
        border: "2px solid rgba(0,0,0,0.25)",
        borderRadius: "10px",
        padding: "10px",
        minWidth: "140px",
        textAlign: "center"
      }
    },
    {
      id: "80078E200",
      position: { x: 180, y: 30 },
      data: {
        label: "80078E200\nHolding Company\nScore: 90",
        entityName: "Holding Company",
        account_id: "80078E200",
        riskLevel: "CRITICAL",
        riskScore: 90,
        country: "Mauritius",
        occupation: "Holding",
        complaintsCount: 2,
        degree: 3
      },
      style: {
        background: "#dc2626",
        color: "#fff",
        border: "2px solid rgba(0,0,0,0.25)",
        borderRadius: "10px",
        padding: "10px",
        minWidth: "140px",
        textAlign: "center"
      }
    },
    {
      id: "80066B990",
      position: { x: 350, y: -40 },
      data: {
        label: "80066B990\nBeneficial Owner\nScore: 95",
        entityName: "Beneficial Owner",
        account_id: "80066B990",
        riskLevel: "CRITICAL",
        riskScore: 95,
        country: "India",
        occupation: "Director",
        complaintsCount: 3,
        degree: 4
      },
      style: {
        background: "#dc2626",
        color: "#fff",
        border: "2px solid rgba(0,0,0,0.25)",
        borderRadius: "10px",
        padding: "10px",
        minWidth: "140px",
        textAlign: "center"
      }
    }
  ],
  edges: [
    { id: "e1", source: "800737690", target: "80011F990", label: "SHARED_OWNER (82%)", animated: true, style: { stroke: "#9333ea", strokeWidth: 2.5 } },
    { id: "e2", source: "800737690", target: "80020C5B0", label: "SHARED_OWNER (74%)", animated: true, style: { stroke: "#9333ea", strokeWidth: 2.5 } },
    { id: "e3", source: "800737690", target: "80006A5E0", label: "RELATED_ACCOUNT", animated: true, style: { stroke: "#9333ea", strokeWidth: 2.5 } },
    { id: "e4", source: "800737690", target: "8007A5B70", label: "BUSINESS_ASSOCIATE", animated: true, style: { stroke: "#9333ea", strokeWidth: 2.5 } },
    { id: "e5", source: "800737690", target: "80093C0D0", label: "BUSINESS_ASSOCIATE", animated: true, style: { stroke: "#9333ea", strokeWidth: 2.5 } },
    { id: "e6", source: "80078E200", target: "800737690", label: "SHARED_OWNER (95%)", animated: true, style: { stroke: "#2563eb", strokeWidth: 2.5 } },
    { id: "e7", source: "80066B990", target: "800737690", label: "BENEFICIAL_OWNER", animated: true, style: { stroke: "#2563eb", strokeWidth: 2.5 } },
  ]
};

export const MOCK_RISK_ANALYTICS = {
  jurisdictionBreakdown: [
    { jurisdiction: "India", entityCount: 54200, highRiskRatio: "14.2%", avgRiskScore: 48 },
    { jurisdiction: "Singapore", entityCount: 18400, highRiskRatio: "22.8%", avgRiskScore: 61 },
    { jurisdiction: "UAE", entityCount: 15200, highRiskRatio: "21.5%", avgRiskScore: 59 },
    { jurisdiction: "USA", entityCount: 14100, highRiskRatio: "9.6%", avgRiskScore: 38 },
    { jurisdiction: "Hong Kong", entityCount: 9800, highRiskRatio: "26.4%", avgRiskScore: 64 },
    { jurisdiction: "France", entityCount: 4200, highRiskRatio: "11.1%", avgRiskScore: 42 },
    { jurisdiction: "Germany", entityCount: 3011, highRiskRatio: "8.4%", avgRiskScore: 36 }
  ],
  occupationBreakdown: [
    { occupation: "International Trading", entityCount: 22400, avgRiskScore: 68 },
    { occupation: "Logistics & Freight", entityCount: 18900, avgRiskScore: 62 },
    { occupation: "Payment Intermediary", entityCount: 12500, avgRiskScore: 71 },
    { occupation: "Business Owner", entityCount: 28400, avgRiskScore: 49 },
    { occupation: "Consultant", entityCount: 19800, avgRiskScore: 44 },
    { occupation: "Software Engineer", entityCount: 16911, avgRiskScore: 28 }
  ],
  currentWeights: {
    kycWeight: 30,
    complaintWeight: 40,
    networkWeight: 30,
    pepMultiplier: 1.5,
    sanctionsHardOverride: true,
    highRiskCutoff: 75,
    structuringThreshold: 50000.0
  }
};

export const MOCK_ALERTS = [
  {
    id: "ALT-101",
    caseId: "CASE-1001",
    accountId: "800737690",
    entityName: "Apex Global Logistics Pvt Ltd",
    category: "Rapid Layering",
    severity: "CRITICAL",
    status: "NEW",
    timestamp: "2026-08-19 14:32:00",
    description: "High-frequency pass-through transfers detected across 8 subordinate offshore accounts within 24 hours. Account risk score 94/100.",
    riskScore: 94,
    country: "India",
    assignedTo: "Senior AML Analyst"
  },
  {
    id: "ALT-102",
    caseId: "CASE-1002",
    accountId: "8013C4030",
    entityName: "Rapid Flow Financial Intermediary",
    category: "Sanctions Hit",
    severity: "CRITICAL",
    status: "INVESTIGATING",
    timestamp: "2026-08-19 13:15:00",
    description: "Watchlist match identified on beneficial ownership registry during wire clearing. Account risk score 91/100.",
    riskScore: 91,
    country: "Singapore",
    assignedTo: "Senior AML Analyst"
  },
  {
    id: "ALT-103",
    caseId: "CASE-1004",
    accountId: "80103A420",
    entityName: "Vanguard Remittance Clearing",
    category: "Structuring / Smurfing",
    severity: "HIGH",
    status: "NEW",
    timestamp: "2026-08-19 11:45:00",
    description: "Repeated cash deposits structured below the ₹50,000 threshold across 6 domestic mule accounts.",
    riskScore: 84,
    country: "India",
    assignedTo: "Senior AML Analyst"
  },
  {
    id: "ALT-104",
    caseId: "CASE-1003",
    accountId: "8000DD890",
    entityName: "Oceanic Horizon Holdings Ltd",
    category: "Shared Directorship",
    severity: "HIGH",
    status: "INVESTIGATING",
    timestamp: "2026-08-18 17:20:00",
    description: "Common director linked to 5+ corporate accounts under active fraud investigation in Dubai and Hong Kong.",
    riskScore: 87,
    country: "UAE",
    assignedTo: "Senior AML Analyst"
  },
  {
    id: "ALT-105",
    caseId: "CASE-1005",
    accountId: "803D08400",
    entityName: "Emma Patel Enterprises",
    category: "Velocity Spike",
    severity: "MEDIUM",
    status: "RESOLVED",
    timestamp: "2026-08-18 09:30:00",
    description: "Transaction volume surged by 450% compared to 30-day baseline. Source of funds documentation verified.",
    riskScore: 78,
    country: "India",
    assignedTo: "AML Investigator"
  },
  {
    id: "ALT-106",
    caseId: "CASE-1006",
    accountId: "814103F31",
    entityName: "Vikram Sharma Trading Co",
    category: "Identity Discrepancy",
    severity: "MEDIUM",
    status: "NEW",
    timestamp: "2026-08-17 15:10:00",
    description: "KYC documents flag mismatch between corporate registration jurisdiction and operating bank branch.",
    riskScore: 75,
    country: "France",
    assignedTo: "AML Investigator"
  }
];

export const MOCK_REPORTS = [
  {
    id: "REP-2026-101",
    title: "SAR - Apex Global Logistics Pvt Ltd",
    reportType: "SAR (Suspicious Activity Report)",
    caseId: "CASE-1001",
    accountId: "800737690",
    entityName: "Apex Global Logistics Pvt Ltd",
    status: "PENDING_APPROVAL",
    riskScore: 94,
    riskLevel: "CRITICAL",
    jurisdiction: "India",
    filedBy: "Senior AML Analyst",
    filingAuthority: "Financial Intelligence Unit (FIU-IND)",
    createdAt: "2026-08-19 14:30:00",
    indicators: ["High-Velocity Cross-Border Layering", "Central Network Hub (8 links)", "Critical Severity: Suspicious Transaction (OPEN)"],
    estimatedVolume: "₹42,500,000",
    narrative: "Investigation Agent Analysis for Case CASE-1001 (Apex Global Logistics Pvt Ltd):\n\nDynamic surveillance flags high-frequency fund dispersion across 42 transactions totaling over ₹42.5M. Shared directorship and high ownership (>70%) links identified across multiple synthetic accounts. Recommend immediate account freeze and expedited SAR submission."
  },
  {
    id: "REP-2026-102",
    title: "STR - Rapid Flow Financial Intermediary",
    reportType: "STR (Suspicious Transaction Report)",
    caseId: "CASE-1002",
    accountId: "8013C4030",
    entityName: "Rapid Flow Financial Intermediary",
    status: "FILED",
    riskScore: 91,
    riskLevel: "CRITICAL",
    jurisdiction: "Singapore",
    filedBy: "Senior AML Analyst",
    filingAuthority: "Monetary Authority of Singapore (MAS) / FIU-IND",
    createdAt: "2026-08-18 16:15:00",
    indicators: ["Circular Wash Transfer Loop", "Politically Exposed Person (PEP)", "Pass-through Velocity Spike"],
    estimatedVolume: "₹28,900,000",
    narrative: "Account displays high-velocity circular pass-through transfers with zero retention balance. 36 transactions executed within 48-hour surveillance window. Direct links to offshore politically exposed persons identified."
  },
  {
    id: "REP-2026-103",
    title: "SAR - Oceanic Horizon Holdings Ltd",
    reportType: "SAR (Suspicious Activity Report)",
    caseId: "CASE-1003",
    accountId: "8000DD890",
    entityName: "Oceanic Horizon Holdings Ltd",
    status: "DRAFT",
    riskScore: 87,
    riskLevel: "HIGH",
    jurisdiction: "UAE",
    filedBy: "Senior AML Analyst",
    filingAuthority: "Financial Intelligence Unit (FIU-IND)",
    createdAt: "2026-08-17 11:00:00",
    indicators: ["High-Centrality Shell Company Hub", "Shared Ownership Exposure (>75%)", "Unusual Account Behaviour (OPEN)"],
    estimatedVolume: "₹64,200,000",
    narrative: "Central star topology connecting 7 distinct trade entities across Dubai and Hong Kong. Disproportionate wire concentration compared to declared trade manifests."
  }
];

export const MOCK_AUDIT_LOGS = [
  {
    id: "AUD-1001",
    timestamp: "2026-08-19 15:12:30 UTC",
    user: "Senior AML Analyst",
    action: "SAR_FILED",
    entityId: "REP-2026-101",
    details: "Generated and queued Suspicious Activity Report (SAR) for Apex Global Logistics Pvt Ltd to FIU-IND.",
    ipAddress: "192.168.1.142 (Internal SIEM)",
    checksum: "SHA256:4FA8B19C92DE701B"
  },
  {
    id: "AUD-1002",
    timestamp: "2026-08-19 14:40:15 UTC",
    user: "Senior AML Analyst",
    action: "ALERT_ESCALATED",
    entityId: "ALT-101",
    details: "Escalated Rapid Layering alert ALT-101 to active Case CASE-1001.",
    ipAddress: "192.168.1.142 (Internal SIEM)",
    checksum: "SHA256:7B02A34C11894EA2"
  },
  {
    id: "AUD-1003",
    timestamp: "2026-08-19 13:20:00 UTC",
    user: "System Engine",
    action: "RISK_RECALCULATED",
    entityId: "CASE-1002",
    details: "Multi-factor composite risk score updated to 91/100 following PEP sanctions cross-reference.",
    ipAddress: "127.0.0.1 (Local ML Service)",
    checksum: "SHA256:99E104FA430D98C1"
  },
  {
    id: "AUD-1004",
    timestamp: "2026-08-19 11:05:40 UTC",
    user: "Admin / Compliance Lead",
    action: "SETTINGS_UPDATED",
    entityId: "CONFIG-01",
    details: "Updated AML scoring weights: KYC=30%, Complaints=40%, Network=30%, PEP Multiplier=1.5x.",
    ipAddress: "192.168.1.105 (Compliance Terminal)",
    checksum: "SHA256:11A4D78E55B3908F"
  },
  {
    id: "AUD-1005",
    timestamp: "2026-08-19 09:00:00 UTC",
    user: "System Engine",
    action: "DATASET_INGEST",
    entityId: "GLOBAL",
    details: "Loaded 118,911 KYC entities, 50,000 relationship edges, and 5,945 fraud complaints from data directory.",
    ipAddress: "127.0.0.1 (Local ML Service)",
    checksum: "SHA256:88FD901AA47C3301"
  }
];

export const MOCK_SETTINGS = {
  kycWeight: 30,
  complaintWeight: 40,
  networkWeight: 30,
  pepMultiplier: 1.5,
  sanctionsHardOverride: true,
  highRiskCutoff: 75,
  structuringThreshold: 50000.0,
  crossBorderRiskBoost: 15,
  investigatorName: "Senior AML Analyst",
  jurisdictionFilter: "ALL",
  autoEscalateCritical: true
};
