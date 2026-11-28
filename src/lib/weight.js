const english = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 })
const urdu = new Intl.NumberFormat('ur-PK', { maximumFractionDigits: 2 })

export function formatWeight(value, language) {
  const formatter = language === 'ur' ? urdu : english
  const formatted = formatter.format(value)
  if (Number(value) > 0 && formatted === formatter.format(0)) {
    return '<' + formatter.format(0.01)
  }
  return formatted
}
