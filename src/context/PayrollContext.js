import React, { createContext, useContext, useState, useCallback } from 'react';

const PayrollContext = createContext();

export const usePayroll = () => {
  const context = useContext(PayrollContext);
  if (!context) throw new Error('usePayroll must be used within a PayrollProvider');
  return context;
};

// Auto-fills the 31-day log grid to match target standard monthly hours
const generateInitialLogs = (stdMonthlyHoursVal = 92, stdHoursVal = 8) => {
  const logs = [];
  let remainingHours = stdMonthlyHoursVal;
  for (let i = 1; i <= 31; i++) {
    let hrs = 0;
    if (remainingHours > 0) {
      hrs = Math.min(remainingHours, stdHoursVal);
      remainingHours -= hrs;
    }
    logs.push({
      day: i,
      hours: hrs > 0 ? String(hrs) : '',
    });
  }
  return logs;
};

const initialState = {
  employeeName: '',
  position: '',
  basicSalary: '',
  allowances: '',
  kpiBonus: '',
  taxRate: '10',
  standardMonthlyHours: '92',
  standardHoursPerDay: '8',
  overtimeHourlyRate: '',
  dailyLogs: generateInitialLogs(92, 8),
};

export const PayrollProvider = ({ children }) => {
  const [payroll, setPayroll] = useState(initialState);
  const [result, setResult] = useState(null);

  const updateField = useCallback((field, value) => {
    setPayroll((prev) => {
      const updated = { ...prev, [field]: value };

      if (field === 'standardMonthlyHours' || field === 'standardHoursPerDay') {
        const stdMonthly = parseFloat(updated.standardMonthlyHours) || 92;
        const stdHrs = parseFloat(updated.standardHoursPerDay) || 8;
        updated.dailyLogs = generateInitialLogs(stdMonthly, stdHrs);
      }
      return updated;
    });
    setResult(null);
  }, []);

  const updateDayHours = useCallback((dayIndex, hours) => {
    setPayroll((prev) => {
      const updated = [...prev.dailyLogs];
      updated[dayIndex] = { ...updated[dayIndex], hours };
      return { ...prev, dailyLogs: updated };
    });
    setResult(null);
  }, []);

  const calculatePayroll = useCallback(() => {
    const basic             = parseFloat(payroll.basicSalary)             || 0;
    const allowances        = parseFloat(payroll.allowances)              || 0;
    const kpiBonus          = parseFloat(payroll.kpiBonus)                || 0;
    const taxRateVal        = parseFloat(payroll.taxRate)                 || 0;
    const targetHours       = parseFloat(payroll.standardMonthlyHours)    || 92;
    const stdHrs            = parseFloat(payroll.standardHoursPerDay)     || 8;
    const otHourlyRateInput = parseFloat(payroll.overtimeHourlyRate)      || 0;

    const hourlyRate = targetHours > 0 ? basic / targetHours : 0;
    const otRate = otHourlyRateInput > 0 ? otHourlyRateInput : hourlyRate;

    let actualHoursWorked = 0;
    payroll.dailyLogs.forEach((d) => {
      actualHoursWorked += parseFloat(d.hours) || 0;
    });

    let rawShortfallHours = 0;
    let totalOvertimeHours = 0;

    if (actualHoursWorked < targetHours) {
      rawShortfallHours = targetHours - actualHoursWorked;
    } else {
      totalOvertimeHours = actualHoursWorked - targetHours;
    }

    let paidOffHoursCredit = 0;
    let totalShortfallHours = rawShortfallHours;

    if (rawShortfallHours > 0) {
      paidOffHoursCredit = Math.min(rawShortfallHours, stdHrs);
      totalShortfallHours = rawShortfallHours - paidOffHoursCredit;
    }

    const deductionAmount = totalShortfallHours * hourlyRate;
    const tier1ThresholdHours = 2 * stdHrs; // 2 days threshold

    let finalBasicPay = basic;
    let finalAllowances = allowances;
    let finalKpiBonus = kpiBonus;

    if (totalShortfallHours > 0) {
      let tier1ShortfallHours = 0;
      let tier2ShortfallHours = 0;

      if (totalShortfallHours <= tier1ThresholdHours) {
        tier1ShortfallHours = totalShortfallHours;
        tier2ShortfallHours = 0;
      } else {
        tier1ShortfallHours = tier1ThresholdHours;
        tier2ShortfallHours = totalShortfallHours - tier1ThresholdHours;
      }

      const tier1Penalty = tier1ShortfallHours * hourlyRate;
      const tier2Penalty = tier2ShortfallHours * hourlyRate;

      const appliedDeductionToDependability = Math.min(allowances, tier1Penalty);
      finalAllowances = allowances - appliedDeductionToDependability;

      const appliedDeductionToBasic = Math.min(basic, tier2Penalty);
      finalBasicPay = basic - appliedDeductionToBasic;
    }

    const overtimePay = totalOvertimeHours * otRate;

    const grossSalary = finalBasicPay + finalAllowances + finalKpiBonus + overtimePay;

    const taxDeduction = grossSalary * (taxRateVal / 100);

    const netSalary = grossSalary - taxDeduction;

    const breakdown = payroll.dailyLogs.map((d) => {
      const h = parseFloat(d.hours) || 0;
      const reg = Math.min(h, stdHrs);
      const ot = Math.max(0, h - stdHrs);
      return {
        day: d.day,
        totalHours: h,
        regular: reg,
        overtime: ot,
      };
    });

    setResult({
      employeeName: payroll.employeeName,
      position: payroll.position,
      proRatedSalary: finalBasicPay.toFixed(2),
      allowances: finalAllowances.toFixed(2),
      kpiBonus: finalKpiBonus.toFixed(2),
      overtimePay: overtimePay.toFixed(2),
      taxRate: taxRateVal.toFixed(1),
      taxDeduction: taxDeduction.toFixed(2),
      grossSalary: grossSalary.toFixed(2),
      netSalary: netSalary.toFixed(2),
      actualHoursWorked: actualHoursWorked.toFixed(1),
      rawShortfallHours: rawShortfallHours.toFixed(1),
      paidOffHoursCredit: paidOffHoursCredit.toFixed(1),
      totalShortfallHours: totalShortfallHours.toFixed(1),
      totalOvertimeHours: totalOvertimeHours.toFixed(1),
      standardMonthlyHours: targetHours,
      standardHoursPerDay: stdHrs,
      hourlyRate: hourlyRate.toFixed(2),
      otRate: otRate.toFixed(2),
      breakdown,
    });
  }, [payroll]);

  const resetPayroll = useCallback(() => {
    setPayroll(initialState);
    setResult(null);
  }, []);

  return (
    <PayrollContext.Provider
      value={{
        payroll,
        result,
        updateField,
        updateDayHours,
        calculatePayroll,
        resetPayroll,
      }}
    >
      {children}
    </PayrollContext.Provider>
  );
};
