export const cmToFeetInches = (cm) => {
    if (!cm) return ''
    const totalInches = cm / 2.54
    let feet = Math.floor(totalInches / 12)
    let inches = Math.round(totalInches % 12)

    if (inches === 12) {
        feet += 1
        inches = 0
    }

    return `${feet}'${inches}"`
}

export const kgToLbs = (kg) => {
    if (!kg) return ''
    return Math.round(kg * 2.20462)
}

export const feetInchesToCm = (feet, inches) => {
    const totalInches = (Number(feet) || 0) * 12 + (Number(inches) || 0)
    return Math.round(totalInches * 2.54)
}

export const lbsToKg = (lbs) => {
    return Math.round((Number(lbs) || 0) / 2.20462 * 10) / 10
}

export const cmToFtIn = (cm) => {
      if (!cm) return { feet: '', inches: '' }
      const totalInches = cm / 2.54
      let feet = Math.floor(totalInches / 12)
      let inches = Math.round(totalInches % 12)
      if (inches === 12) { feet += 1; inches = 0 }
      return { feet: String(feet), inches: String(inches) }
  }
