import React, { useState } from 'react'
import NumberCard from './components/NumberCard'

export default function App() {
  // defaults
  const defaults = {
    currentFCF: 23350.57,
    fcf5Growth: 0.2069,
    fcf610Growth: 0.10,
    discountRate: 0.12,
    terminalRate: 0.04,
    years: 10,
    sharesOut: 1252.78,
    netDebt: -3182.62,
    marginOfSafety: 0.2,
    ttmEPS: 16.27,
    epsCagr10: 0.0545,
    exitPE: 25,
    currentPE: 25.82,
    cmp: 420.25,
    ttmBVPS: 54.75,
    bvpsCagr10: 0.0134,
    exitPB: 7,
    netProfitMargin: 0.2706,
    assetTurnover: 0.87,
    equityMultiplier: 1.23,
  }

  // DCF
  const [currentFCF, setCurrentFCF] = useState(defaults.currentFCF)
  const [fcf5Growth, setFcf5Growth] = useState(defaults.fcf5Growth)
  const [fcf610Growth, setFcf610Growth] = useState(defaults.fcf610Growth)
  const [discountRate, setDiscountRate] = useState(defaults.discountRate)
  const [terminalRate, setTerminalRate] = useState(defaults.terminalRate)
  const [years, setYears] = useState(defaults.years)
  const [sharesOut, setSharesOut] = useState(defaults.sharesOut)
  const [netDebt, setNetDebt] = useState(defaults.netDebt)
  const [marginOfSafety, setMarginOfSafety] = useState(defaults.marginOfSafety)

  // Earnings Multiple
  const [ttmEPS, setTtmEPS] = useState(defaults.ttmEPS)
  const [epsCagr10, setEpsCagr10] = useState(defaults.epsCagr10)
  const [exitPEState, setExitPEState] = useState(defaults.exitPE)
  const [discountRateEM, setDiscountRateEM] = useState(defaults.discountRate)
  const [epsYears, setEpsYears] = useState(10)

  // BVPS
  const [ttmBVPS, setTtmBVPS] = useState(defaults.ttmBVPS)
  const [bvpsCagr10, setBvpsCagr10] = useState(defaults.bvpsCagr10)
  const [exitPBState, setExitPBState] = useState(defaults.exitPB)
  const [discountRateBV, setDiscountRateBV] = useState(defaults.discountRate)

  // DuPont
  const [netProfitMargin, setNetProfitMargin] = useState(defaults.netProfitMargin)
  const [assetTurnover, setAssetTurnover] = useState(defaults.assetTurnover)
  const [equityMultiplier, setEquityMultiplier] = useState(defaults.equityMultiplier)

  function numberFormat(x) {
    if (!isFinite(x)) return '—'
    return Number(x).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
  }

  function calculateDCF() {
    if (discountRate <= terminalRate) {
      return { error: 'Discount rate must be greater than terminal growth rate.' }
    }
    let projected = []
    let fcf = currentFCF
    for (let y = 1; y <= years; y++) {
      const growth = y <= 5 ? fcf5Growth : fcf610Growth
      fcf = fcf * (1 + growth)
      const pv = fcf / Math.pow(1 + discountRate, y)
      projected.push({ year: y, fcf: fcf, pv })
    }
    const lastFCF = projected[projected.length - 1].fcf
    const terminalFCF = lastFCF * (1 + terminalRate)
    const terminalValue = terminalFCF / (discountRate - terminalRate)
    const pvTerminal = terminalValue / Math.pow(1 + discountRate, years)
    const sumPV = projected.reduce((s, p) => s + p.pv, 0)
    const enterpriseValue = sumPV + pvTerminal
    const equityValue = enterpriseValue - netDebt
    const intrinsicPerShare = equityValue / sharesOut
    const intrinsicWithMOS = intrinsicPerShare * (1 - marginOfSafety)
    return {
      projected,
      terminalFCF,
      terminalValue,
      pvTerminal,
      enterpriseValue,
      equityValue,
      intrinsicPerShare,
      intrinsicWithMOS,
    }
  }

  function calculateEarningsMultiple() {
    let eps = ttmEPS
    let projectedEPS = []
    for (let y = 1; y <= epsYears; y++) {
      eps = eps * (1 + epsCagr10)
      projectedEPS.push({ year: y, eps })
    }
    const epsAtExit = projectedEPS[projectedEPS.length - 1].eps
    const priceAtExit = epsAtExit * exitPEState
    const pvPrice = priceAtExit / Math.pow(1 + discountRateEM, epsYears)
    return { projectedEPS, epsAtExit, priceAtExit, pvPrice }
  }

  function calculateBVPS() {
    let bvps = ttmBVPS
    let projected = []
    for (let y = 1; y <= 10; y++) {
      bvps = bvps * (1 + bvpsCagr10)
      projected.push({ year: y, bvps })
    }
    const bvpsAtExit = projected[projected.length - 1].bvps
    const priceAtExit = bvpsAtExit * exitPBState
    const pvPrice = priceAtExit / Math.pow(1 + discountRateBV, 10)
    return { projected, bvpsAtExit, priceAtExit, pvPrice }
  }

  function calculateDuPont() {
    const roe = netProfitMargin * assetTurnover * equityMultiplier
    return { roe }
  }

  const dcf = calculateDCF()
  const em = calculateEarningsMultiple()
  const bv = calculateBVPS()
  const dp = calculateDuPont()

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Valuation Toolkit</h1>
          <p className="text-sm text-gray-600 mt-1">DCF, Earnings Multiple, BVPS and DuPont. Frontend prototype.</p>
        </header>

        <section className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">DCF Analysis</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-600">Initial FCF (Rs. Cr.)</label>
              <input type="number" value={currentFCF} onChange={(e) => setCurrentFCF(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">FCF Growth % (1 to 5 year)</label>
              <input type="number" step="0.01" value={fcf5Growth * 100} onChange={(e) => setFcf5Growth((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">FCF Growth % (6 to 10 year)</label>
              <input type="number" step="0.01" value={fcf610Growth * 100} onChange={(e) => setFcf610Growth((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />
            </div>

            <div>
              <label className="text-sm text-gray-600">Discount Rate % (WACC)</label>
              <input type="number" step="0.01" value={discountRate * 100} onChange={(e) => setDiscountRate((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Terminal Rate %</label>
              <input type="number" step="0.01" value={terminalRate * 100} onChange={(e) => setTerminalRate((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Years (Forecast)</label>
              <input type="number" value={years} onChange={(e) => setYears(parseInt(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />
            </div>

            <div>
              <label className="text-sm text-gray-600">Shares (Cr.)</label>
              <input type="number" value={sharesOut} onChange={(e) => setSharesOut(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Net Debt (Rs. Cr.)</label>
              <input type="number" value={netDebt} onChange={(e) => setNetDebt(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Margin of Safety %</label>
              <input type="number" step="0.01" value={marginOfSafety * 100} onChange={(e) => setMarginOfSafety((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <NumberCard label="Enterprise Value" value={isFinite(dcf.enterpriseValue) ? `₹ ${numberFormat(dcf.enterpriseValue)}` : '—'} />
            <NumberCard label="Equity Value" value={isFinite(dcf.equityValue) ? `₹ ${numberFormat(dcf.equityValue)}` : '—'} />
            <NumberCard label="Intrinsic / Share" value={isFinite(dcf.intrinsicPerShare) ? `₹ ${numberFormat(dcf.intrinsicPerShare)}` : '—'} small={isFinite(dcf.intrinsicWithMOS) ? `After MOS: ₹ ${numberFormat(dcf.intrinsicWithMOS)}` : ''} />
          </div>
        </section>

        <section className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Earnings Multiple Approach</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-gray-600">TTM EPS (Rs)</label>
              <input type="number" value={ttmEPS} onChange={(e) => setTtmEPS(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Estimated CAGR in EPS % (Next 10 yrs)</label>
              <input type="number" step="0.01" value={epsCagr10 * 100} onChange={(e) => setEpsCagr10((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />
            </div>

            <div>
              <label className="text-sm text-gray-600">Estimated PE in 10th year</label>
              <input type="number" value={exitPEState} onChange={(e) => setExitPEState(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Discount Rate %</label>
              <input type="number" step="0.01" value={discountRateEM * 100} onChange={(e) => setDiscountRateEM((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />
            </div>

            <div>
              <label className="text-sm text-gray-600">Margin of Safety %</label>
              <input type="number" step="0.01" value={marginOfSafety * 100} onChange={(e) => setMarginOfSafety((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Current PE</label>
              <div className="mt-1 font-semibold">{defaults.currentPE}</div>
            </div>

            <div>
              <label className="text-sm text-gray-600">CMP (Current Market Price)</label>
              <input type="number" value={defaults.cmp} disabled className="mt-1 w-full rounded border p-2 bg-gray-100" />

              <label className="text-sm text-gray-600 mt-3">Estimated EPS after 10 years</label>
              <div className="mt-1 font-semibold">{`₹ ${numberFormat(em.epsAtExit)}`}</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <NumberCard label="Estimated Stock Price (After 10 Yr)" value={`₹ ${numberFormat(em.priceAtExit)}`} />
            <NumberCard label="Present value of stock (PV)" value={`₹ ${numberFormat(em.pvPrice)}`} />
            <NumberCard label="Fair value (After MOS)" value={`₹ ${numberFormat(em.pvPrice * (1 - marginOfSafety))}`} />
          </div>
        </section>

        <section className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">BVPS Analysis</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-gray-600">TTM BVPS (Rs)</label>
              <input type="number" value={ttmBVPS} onChange={(e) => setTtmBVPS(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Estimated CAGR in BVPS % (Next 10 yrs)</label>
              <input type="number" step="0.01" value={bvpsCagr10 * 100} onChange={(e) => setBvpsCagr10((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />
            </div>

            <div>
              <label className="text-sm text-gray-600">Estimated PB in 10th year</label>
              <input type="number" value={exitPBState} onChange={(e) => setExitPBState(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Discount Rate %</label>
              <input type="number" step="0.01" value={discountRateBV * 100} onChange={(e) => setDiscountRateBV((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />
            </div>

            <div>
              <label className="text-sm text-gray-600">Margin of Safety %</label>
              <input type="number" step="0.01" value={marginOfSafety * 100} onChange={(e) => setMarginOfSafety((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Current PB</label>
              <div className="mt-1 font-semibold">—</div>
            </div>

            <div>
              <label className="text-sm text-gray-600">Estimated BVPS after 10 years</label>
              <div className="mt-1 font-semibold">{`₹ ${numberFormat(bv.bvpsAtExit)}`}</div>

              <label className="text-sm text-gray-600 mt-3">Estimated Stock Price (After 10 Yr)</label>
              <div className="mt-1 font-semibold">{`₹ ${numberFormat(bv.priceAtExit)}`}</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <NumberCard label="Present value of stock (in Rs.)" value={`₹ ${numberFormat(bv.pvPrice)}`} />
            <NumberCard label="Fair value (After MOS)" value={`₹ ${numberFormat(bv.pvPrice * (1 - marginOfSafety))}`} />
            <NumberCard label="CMP" value={`₹ ${numberFormat(defaults.cmp)}`} />
          </div>
        </section>

        <section className="bg-white rounded-lg shadow p-6 mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">DuPont Analysis</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-600">Net Profit Margin (%)</label>
              <input type="number" step="0.01" value={netProfitMargin * 100} onChange={(e) => setNetProfitMargin((parseFloat(e.target.value) || 0) / 100)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Asset Turnover (x)</label>
              <input type="number" step="0.01" value={assetTurnover} onChange={(e) => setAssetTurnover(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />
            </div>

            <div>
              <label className="text-sm text-gray-600">Leverage Multiplier (Equity Mult.)</label>
              <input type="number" step="0.01" value={equityMultiplier} onChange={(e) => setEquityMultiplier(parseFloat(e.target.value) || 0)} className="mt-1 w-full rounded border p-2" />

              <label className="text-sm text-gray-600 mt-3">Computed ROE (%)</label>
              <div className="mt-1 font-semibold">{`${(dp.roe * 100).toFixed(2)} %`}</div>
            </div>

            <div className="bg-gray-50 rounded p-4">
              <div className="text-sm text-gray-600">Interpretation</div>
              <div className="mt-2 text-sm text-gray-700">ROE = Margin × Turnover × Leverage. Improve any component to raise ROE. Use DuPont to find which piece to prioritize.</div>
            </div>
          </div>
        </section>

        <footer className="text-sm text-gray-500 mb-8">Prototype — adapt as needed. For production deploy, wire real company data and add validation & tests.</footer>
      </div>
    </div>
  )
}
