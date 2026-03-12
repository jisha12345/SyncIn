# SyncIn - Incentive Revenue Dashboard

Real-time incentive dashboard that reflects the plan pillars:

- **Fairness**: equal opportunity scoring trend
- **Transparency**: live visibility and scorecard coverage
- **Motivation**: progressive payout and milestone progress
- **Agility**: adaptability based on current operational volatility

## What this dashboard shows

- Live revenue movement (improvement/decline/stable)
- Tick-by-tick revenue delta
- Incentive payout based on progressive payout bands
- Real-time revenue line chart
- Incentive payout bar chart
- Event feed of improvement and decline moments

## Run locally

From the repository root:

```bash
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

## Files

- `index.html` - dashboard layout
- `styles.css` - dashboard styling
- `app.js` - real-time simulation, trend detection, and chart rendering
