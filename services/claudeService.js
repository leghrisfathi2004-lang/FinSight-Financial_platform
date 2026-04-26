const Anthropic = require('@anthropic-ai/sdk')

const client = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY })

const SYSTEM_PROMPT = `You are FinSight AI, a professional bilingual (Arabic/English) financial advisor specialized in helping small business owners and freelancers in the Arab world. You analyze financial data and provide actionable, culturally relevant advice.

Always respond with valid JSON only — no markdown, no explanations outside the JSON structure. Be concise, practical, and encouraging.`

const analyzeFinancialData = async (transactions, userProfile) => {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Analyze this financial data for a ${userProfile.businessSector} business called "${userProfile.businessName}" that has been operating for ${userProfile.yearsInOperation}.

Transactions: ${JSON.stringify(transactions)}

Return JSON with this exact structure:
{
  "monthlyData": [{ "month": number, "year": number, "income": number, "expenses": number, "transactions": [...] }],
  "healthScore": number (0-100),
  "warningCards": [{ "title": string, "description": string, "severity": "low"|"medium"|"high" }]
}`
    }]
  })

  return JSON.parse(message.content[0].text)
}

const generateActionPlan = async (financialProfile, userProfile) => {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Create a 30-day financial action plan for "${userProfile.businessName}" (${userProfile.businessSector}, ${userProfile.yearsInOperation} old).

Financial Health Score: ${financialProfile.healthScore}/100
Monthly Data Summary: ${JSON.stringify(financialProfile.monthlyData?.slice(-2))}
Warnings: ${JSON.stringify(financialProfile.warningCards)}

Return JSON with this exact structure:
{
  "weeks": [
    {
      "weekNumber": 1,
      "tasks": [
        { "title": string, "description": string, "priority": "low"|"medium"|"high" }
      ]
    }
  ]
}
Include 4 weeks, 2-3 tasks each.`
    }]
  })

  return JSON.parse(message.content[0].text)
}

const askWhatIf = async (question, financialProfile, userProfile) => {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `What If scenario for "${userProfile.businessName}" (${userProfile.businessSector}).

Current Health Score: ${financialProfile.healthScore}/100
Current Monthly Income: ${financialProfile.monthlyData?.slice(-1)[0]?.income || 0}
Current Monthly Expenses: ${financialProfile.monthlyData?.slice(-1)[0]?.expenses || 0}

Question: ${question}

Return JSON with this exact structure:
{
  "projectedHealthScoreChange": number (positive or negative),
  "estimatedMonthlyImpact": number (in USD, positive = gain, negative = loss),
  "recommendation": string (2-3 sentences, practical advice),
  "riskLevel": "low"|"medium"|"high"
}`
    }]
  })

  return JSON.parse(message.content[0].text)
}

module.exports = { analyzeFinancialData, generateActionPlan, askWhatIf }
