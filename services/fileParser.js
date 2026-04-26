const pdfParse = require('pdf-parse')
const xlsx = require('xlsx')

const parsePDF = async (buffer) => {
  const data = await pdfParse(buffer)
  const lines = data.text.split('\n').filter(l => l.trim())
  const transactions = []

  for (const line of lines) {
    const match = line.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+([\-\+]?\d+[\.,]\d{2})/)
    if (match) {
      const amount = parseFloat(match[3].replace(',', '.').replace(/[^0-9.\-]/g, ''))
      transactions.push({
        date: new Date(match[1]),
        description: match[2].trim(),
        amount: Math.abs(amount),
        type: amount < 0 ? 'expense' : 'income'
      })
    }
  }

  return transactions
}

const parseExcel = (buffer) => {
  const workbook = xlsx.read(buffer, { type: 'buffer' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' })
  const transactions = []

  for (const row of rows) {
    const values = Object.values(row)
    const dateVal = values.find(v => v instanceof Date || (typeof v === 'string' && /\d{1,2}[\/\-]\d{1,2}/.test(v)))
    const amountVal = values.find(v => typeof v === 'number' && Math.abs(v) > 0)

    if (dateVal && amountVal !== undefined) {
      transactions.push({
        date: new Date(dateVal),
        description: values.find(v => typeof v === 'string' && v.length > 2) || 'Transaction',
        amount: Math.abs(amountVal),
        type: amountVal < 0 ? 'expense' : 'income'
      })
    }
  }

  return transactions
}

module.exports = { parsePDF, parseExcel }
