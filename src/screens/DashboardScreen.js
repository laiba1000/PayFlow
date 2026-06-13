import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePayroll } from '../context/PayrollContext';
import { generateAndSharePDF } from '../utils/generatePdf';


const InputRow = ({ label, value, onChangeText, placeholder, keyboardType }) => (
  <View style={styles.inputRow}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || '0.00'}
        placeholderTextColor="#4A5568"
        keyboardType={keyboardType || 'numeric'}
      />
    </View>
  </View>
);

const ResultCard = ({ label, value, sub, highlight, color }) => (
  <View style={[styles.resultCard, highlight && styles.resultCardHighlight]}>
    <View style={{ flex: 1 }}>
      <Text style={[styles.resultLabel, highlight && styles.resultLabelHighlight]}>
        {label}
      </Text>
      {sub ? (
        <Text style={[styles.resultSub, highlight && { color: 'rgba(255,255,255,0.65)' }]}>
          {sub}
        </Text>
      ) : null}
    </View>
    <Text style={[styles.resultValue, { color: color || (highlight ? '#fff' : '#6C63FF') }]}>
      {value}
    </Text>
  </View>
);


export default function DashboardScreen({ navigation }) {
  const {
    payroll,
    result,
    updateField,
    updateDayHours,
    calculatePayroll,
    resetPayroll,
  } = usePayroll();

  const [pdfLoading, setPdfLoading] = useState(false);

  React.useEffect(() => {
    if (payroll.basicSalary && payroll.standardMonthlyHours && parseFloat(payroll.standardMonthlyHours) > 0) {
      calculatePayroll();
    }
  }, [payroll, calculatePayroll]);

  const formatCurrency = (val) =>
    `Rs. ${parseFloat(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleCalculate = () => {
    if (!payroll.basicSalary) {
      Alert.alert('Missing Field', 'Please enter at least a Basic Salary to calculate.');
      return;
    }
    if (!payroll.standardMonthlyHours || parseFloat(payroll.standardMonthlyHours) <= 0) {
      Alert.alert('Invalid Field', 'Please enter standard monthly hours (e.g. 92).');
      return;
    }
    calculatePayroll();
  };

  const handleGeneratePDF = async () => {
    if (!result) {
      Alert.alert('No Data', 'Please calculate payroll first before generating a PDF.');
      return;
    }
    try {
      setPdfLoading(true);
      await generateAndSharePDF(result);
    } catch (err) {
      Alert.alert('PDF Error', err.message || 'Could not generate PDF.');
    } finally {
      setPdfLoading(false);
    }
  };

  const filledDays = payroll.dailyLogs.filter(
    (d) => d.hours !== '' && parseFloat(d.hours) > 0
  ).length;
  const totalHrsEntered = payroll.dailyLogs.reduce(
    (sum, d) => sum + (parseFloat(d.hours) || 0),
    0
  );
  const stdHrs = parseFloat(payroll.standardHoursPerDay) || 8;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E1A" />

      <View style={styles.topBar}>
        <View>
          <Text style={styles.topBarTitle}>Payroll Calculator</Text>
          <Text style={styles.topBarSub}>PayFlow · HR Suite</Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => navigation.replace('Login')}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Employee Info & Work Config</Text>
          <View style={styles.card}>
            <InputRow
              label="Full Name"
              value={payroll.employeeName}
              onChangeText={(v) => updateField('employeeName', v)}
              placeholder="e.g. Ahmed Saleem"
              keyboardType="default"
            />
            <InputRow
              label="Position / Role"
              value={payroll.position}
              onChangeText={(v) => updateField('position', v)}
              placeholder="e.g. Software Engineer"
              keyboardType="default"
            />
            <InputRow
              label="Standard Monthly Hours"
              value={payroll.standardMonthlyHours}
              onChangeText={(v) => updateField('standardMonthlyHours', v)}
              placeholder="e.g. 92"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Compensation & Taxes</Text>
          <View style={styles.card}>
            <InputRow
              label="Basic Salary (Monthly)"
              value={payroll.basicSalary}
              onChangeText={(v) => updateField('basicSalary', v)}
              placeholder="e.g. 50000"
            />
            <InputRow
              label="DEPENDABILITY (Allowances)"
              value={payroll.allowances}
              onChangeText={(v) => updateField('allowances', v)}
              placeholder="e.g. 2000"
            />
            <InputRow
              label="KPI Bonus"
              value={payroll.kpiBonus}
              onChangeText={(v) => updateField('kpiBonus', v)}
              placeholder="e.g. 5000"
            />
            <InputRow
              label="Withholding Tax Rate (%)"
              value={payroll.taxRate}
              onChangeText={(v) => updateField('taxRate', v)}
              placeholder="e.g. 10"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hours & Overtime Settings</Text>
          <View style={styles.card}>
            <InputRow
              label="Standard Hours per Day"
              value={payroll.standardHoursPerDay}
              onChangeText={(v) => updateField('standardHoursPerDay', v)}
              placeholder="e.g. 8"
            />
            <InputRow
              label="Overtime Hourly Rate (Rs./hr)"
              value={payroll.overtimeHourlyRate}
              onChangeText={(v) => updateField('overtimeHourlyRate', v)}
              placeholder="e.g. 300"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Hours Worked</Text>

          <View style={styles.hoursSummaryRow}>
            <View style={styles.hoursBadge}>
              <Text style={styles.hoursBadgeVal}>{filledDays}</Text>
              <Text style={styles.hoursBadgeLbl}>Days Logged</Text>
            </View>
            <View style={styles.hoursBadge}>
              <Text style={styles.hoursBadgeVal}>{totalHrsEntered.toFixed(1)}</Text>
              <Text style={styles.hoursBadgeLbl}>Total Hours</Text>
            </View>
            <View style={styles.hoursBadge}>
              <Text style={styles.hoursBadgeVal}>
                {Math.max(0, totalHrsEntered - filledDays * stdHrs).toFixed(1)}
              </Text>
              <Text style={styles.hoursBadgeLbl}>OT Hours</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.gridHeader}>
              <Text style={[styles.gridHeaderText, { flex: 1.5 }]}>Day</Text>
              <Text style={[styles.gridHeaderText, { flex: 2, textAlign: 'center' }]}>Hours Worked</Text>
              <Text style={[styles.gridHeaderText, { flex: 1.5, textAlign: 'right' }]}>
                OT ({`>${stdHrs}h`})
              </Text>
            </View>

            {payroll.dailyLogs.map((dayLog, idx) => {
              const h = parseFloat(dayLog.hours) || 0;
              const ot = Math.max(0, h - stdHrs);
              const hasOT = ot > 0;
              const isEmpty = dayLog.hours === '' || h === 0;

              return (
                <View
                  key={dayLog.day}
                  style={[
                    styles.dayRow,
                    hasOT && styles.dayRowOT,
                    idx % 2 === 0 && styles.dayRowAlt,
                  ]}
                >
                  <Text style={styles.dayNum}>
                    Day {String(dayLog.day).padStart(2, '0')}
                  </Text>
                  <View style={styles.dayInputWrapper}>
                    <TextInput
                      style={styles.dayInput}
                      value={dayLog.hours}
                      onChangeText={(v) => updateDayHours(idx, v)}
                      placeholder="—"
                      placeholderTextColor="#2D3748"
                      keyboardType="numeric"
                      maxLength={5}
                    />
                  </View>
                  <View style={styles.dayOTWrapper}>
                    {isEmpty ? (
                      <Text style={styles.dayOTEmpty}>—</Text>
                    ) : hasOT ? (
                      <View style={styles.otBadge}>
                        <Text style={styles.otBadgeText}>+{ot.toFixed(1)}h</Text>
                      </View>
                    ) : (
                      <View style={styles.regularBadge}>
                        <Text style={styles.regularBadgeText}>REG</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.calcBtn}
            onPress={handleCalculate}
            activeOpacity={0.85}
          >
            <Text style={styles.calcBtnText}>Calculate</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={resetPayroll}
            activeOpacity={0.85}
          >
            <Text style={styles.resetBtnText}>Reset</Text>
          </TouchableOpacity>
        </View>

        {result && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payroll Summary</Text>

            <View style={styles.metaRow}>
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>
                  {result.actualHoursWorked} / {result.standardMonthlyHours}h
                </Text>
              </View>
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>{result.totalOvertimeHours}h OT</Text>
              </View>
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>{result.paidOffHoursCredit}h Paid Off</Text>
              </View>
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>{result.totalShortfallHours}h shortfall</Text>
              </View>
            </View>

            <ResultCard
              label="BASIC PAY"
              sub="Reduced by shortfall beyond 2 days"
              value={formatCurrency(result.proRatedSalary)}
              color="#6C63FF"
            />
            <ResultCard
              label="DEPENDABILITY"
              sub="Reduced by first 2 days of shortfall"
              value={formatCurrency(result.allowances)}
              color="#68D391"
            />
            <ResultCard
              label="KPI"
              sub="KPI bonus remains untouched"
              value={formatCurrency(result.kpiBonus)}
              color="#F6AD55"
            />
            <ResultCard
              label="OVERTIME"
              sub="Extra hours worked pay"
              value={formatCurrency(result.overtimePay)}
              color="#76E4F7"
            />
            <ResultCard
              label="TAX"
              sub={`Deducted at ${result.taxRate}%`}
              value={`-${formatCurrency(result.taxDeduction)}`}
              color="#FC8181"
            />
            <ResultCard
              label="NET SALARY"
              sub="Total take-home pay"
              value={formatCurrency(result.netSalary)}
              highlight
            />

            <TouchableOpacity
              style={styles.pdfBtn}
              onPress={handleGeneratePDF}
              activeOpacity={0.85}
              disabled={pdfLoading}
            >
              {pdfLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.pdfBtnText}>Generate & Share PDF Payslip</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 48 }} />
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0A0E1A' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#141824',
    borderBottomWidth: 1,
    borderBottomColor: '#1E2538',
  },
  topBarTitle: { fontSize: 20, fontWeight: '800', color: '#F7F9FC' },
  topBarSub: { fontSize: 12, color: '#718096', marginTop: 2 },
  logoutBtn: {
    backgroundColor: '#1A2035',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#2D3748',
  },
  logoutText: { color: '#FC8181', fontSize: 13, fontWeight: '600' },

  // Sections
  section: { marginTop: 24 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#718096',
    letterSpacing: 0.6,
    marginBottom: 12,
    textTransform: 'uppercase',
  },

  // Card
  card: {
    backgroundColor: '#141824',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E2538',
  },

  // Input Row
  inputRow: { marginBottom: 16 },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#718096',
    marginBottom: 7,
    letterSpacing: 0.4,
  },
  inputWrapper: {
    backgroundColor: '#0D1117',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2D3748',
    paddingHorizontal: 14,
    height: 48,
    justifyContent: 'center',
  },
  input: { color: '#F7F9FC', fontSize: 15 },

  // Hours Summary Bar
  hoursSummaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  hoursBadge: {
    flex: 1,
    backgroundColor: '#141824',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E2538',
    paddingVertical: 12,
    alignItems: 'center',
  },
  hoursBadgeVal: { fontSize: 20, fontWeight: '800', color: '#6C63FF' },
  hoursBadgeLbl: { fontSize: 10, color: '#718096', marginTop: 3, fontWeight: '600', textTransform: 'uppercase' },

  // Daily Grid
  gridHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1E2538',
  },
  gridHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4A5568',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  dayRowAlt: { backgroundColor: 'rgba(255,255,255,0.02)' },
  dayRowOT: { backgroundColor: 'rgba(108,99,255,0.07)' },
  dayNum: {
    flex: 1.5,
    fontSize: 14,
    fontWeight: '700',
    color: '#A0AEC0',
  },
  dayInputWrapper: {
    flex: 2,
    backgroundColor: '#0D1117',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2D3748',
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 10,
    marginHorizontal: 6,
  },
  dayInput: { color: '#F7F9FC', fontSize: 14, textAlign: 'center' },
  dayOTWrapper: { flex: 1.5, alignItems: 'flex-end' },
  dayOTEmpty: { color: '#2D3748', fontSize: 13 },
  otBadge: {
    backgroundColor: 'rgba(108,99,255,0.2)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.4)',
  },
  otBadgeText: { color: '#9F8FFF', fontSize: 11, fontWeight: '700' },
  regularBadge: {
    backgroundColor: 'rgba(104,211,145,0.12)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(104,211,145,0.25)',
  },
  regularBadgeText: { color: '#68D391', fontSize: 10, fontWeight: '700' },

  // Action Buttons
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  calcBtn: {
    flex: 1,
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  calcBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  resetBtn: {
    flex: 0.45,
    backgroundColor: '#1A2035',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#2D3748',
  },
  resetBtnText: { color: '#A0AEC0', fontSize: 15, fontWeight: '600' },

  // Result Cards
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  metaBadge: {
    backgroundColor: '#1A2035',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#2D3748',
  },
  metaBadgeText: { color: '#A0AEC0', fontSize: 11, fontWeight: '600' },
  resultCard: {
    backgroundColor: '#141824',
    borderRadius: 14,
    padding: 16,
    marginVertical: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E2538',
  },
  resultCardHighlight: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  resultLabel: { fontSize: 13, color: '#A0AEC0', fontWeight: '600' },
  resultLabelHighlight: { color: 'rgba(255,255,255,0.85)' },
  resultSub: { fontSize: 11, color: '#4A5568', marginTop: 3 },
  resultValue: { fontSize: 16, fontWeight: '800' },

  // PDF Button
  pdfBtn: {
    marginTop: 16,
    backgroundColor: '#1E3A5F',
    borderRadius: 14,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: '#2563EB',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  pdfBtnText: { color: '#93C5FD', fontSize: 15, fontWeight: '700' },
});
