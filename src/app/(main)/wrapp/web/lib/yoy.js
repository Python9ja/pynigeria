// lib/yoy.js — year-on-year comparison for a member.
// Compares current period vs previous period (same member, same metric, comparable coverage).
// Returns [{ metric, previous, current, display }]

export function compareYOY(memberId, currentPeriodStart, currentPeriodEnd, previousPeriodStart, previousPeriodEnd) {
  // 1. Same member (match by memberNo or senderKey)
  // 2. Same metric definition (metricVersion)
  // 3. Same coverage (same months covered)
  // 4. Min previous value of 5 before showing percentage
  // 5. Show only up or steady changes — never declines
  // 6. New members: "First year in the archive."

  // For now, placeholder implementation
  return [
    {
      metric: 'activeMonths',
      previous: 5,
      current: 9,
      display: 'Up from 5 months in 2025'
    }
  ];
}
