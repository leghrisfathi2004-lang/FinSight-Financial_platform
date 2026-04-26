const calculateHealthScore = (monthlyData, dailyEntries = []) => {
  if (!monthlyData || monthlyData.length === 0) return 0

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  const currentMonthData = monthlyData.find(
    m => m.month === currentMonth && m.year === currentYear
  )

  const dailyIncome = dailyEntries
    .filter(e => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0)
  const dailyExpenses = dailyEntries
    .filter(e => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0)

  const totalIncome = (currentMonthData?.income || 0) + dailyIncome
  const totalExpenses = (currentMonthData?.expenses || 0) + dailyExpenses

  if (totalIncome === 0) return 0

  const cashFlowRatio = Math.min((totalIncome - totalExpenses) / totalIncome, 1)
  const expenseRatio = 1 - Math.min(totalExpenses / totalIncome, 1)

  const recentMonths = monthlyData.slice(-3)
  let incomeStability = 0
  if (recentMonths.length >= 2) {
    const incomes = recentMonths.map(m => m.income)
    const avg = incomes.reduce((a, b) => a + b, 0) / incomes.length
    const variance = incomes.reduce((sum, i) => sum + Math.pow(i - avg, 2), 0) / incomes.length
    const stdDev = Math.sqrt(variance)
    incomeStability = avg > 0 ? Math.max(0, 1 - stdDev / avg) : 0
  } else {
    incomeStability = 0.5
  }

  const score = (cashFlowRatio * 0.4 + expenseRatio * 0.35 + incomeStability * 0.25) * 100
  return Math.round(Math.max(0, Math.min(100, score)))
}

module.exports = { calculateHealthScore }
