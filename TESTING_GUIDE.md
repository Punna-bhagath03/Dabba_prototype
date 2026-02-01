# Dabba Trading App - Testing Guide

## 🚀 Quick Start

### 1. Install Dependencies (if not already done)
```bash
npm install
```

### 2. Start the Development Server

**Option A: Start with interactive menu**
```bash
npm start
# or
npx expo start
```

**Option B: Start for specific platform**
```bash
# For iOS Simulator (Mac only)
npm run ios

# For Android Emulator
npm run android

# For Web Browser
npm run web
```

### 3. Choose Your Testing Platform

After running `npm start`, you'll see a QR code and options:
- **Press `i`** - Open iOS Simulator (requires Xcode on Mac)
- **Press `a`** - Open Android Emulator (requires Android Studio)
- **Press `w`** - Open in Web Browser
- **Scan QR code** - Open in Expo Go app on your physical device

---

## 📱 Testing the App

### Step 1: Login
1. The app will start at the **Login Screen**
2. Use demo credentials:
   - **Username:** `trader1`
   - **Password:** `password123`
3. Tap "Login" button
4. You should be redirected to the Dashboard

### Step 2: Explore Dashboard
On the Dashboard tab, you should see:
- ✅ **Available Balance:** ₹1,000
- ✅ **Leverage:** 20×
- ✅ **Trading Power:** ₹20,000 (Balance × Leverage)
- ✅ **Equity:** ₹1,000 (initially same as balance)
- ✅ **Total P&L:** ₹0.00 (no positions yet)
- ✅ **Account Status:** ACTIVE (green badge)

### Step 3: View Market Prices
1. Tap the **"Market"** tab at the bottom
2. You should see 5 instruments:
   - NIFTY
   - BANKNIFTY
   - RELIANCE
   - TCS
   - INFY
3. **Watch prices update** - They change every 2 seconds automatically
4. Prices show:
   - Current price
   - Change amount (green for up, red for down)
   - Change percentage

### Step 4: Place a Trade
1. From Dashboard, tap **"Place Trade"** button
   OR
   From Market tab, you can navigate to trade screen
2. In the Trade screen:
   - Select **BUY** or **SELL** side
   - Choose an instrument (e.g., NIFTY)
   - Enter quantity (e.g., 1)
   - Review the trade summary showing:
     - Entry price
     - Exposure amount
     - Trading power available
3. Tap the **BUY** or **SELL** button
4. You should see a success message
5. Tap "OK" to return

### Step 5: View Your Positions
1. Tap the **"Positions"** tab at the bottom
2. You should see your open position(s) showing:
   - Instrument name
   - Side (BUY/SELL)
   - Quantity
   - Entry price
   - Current price (updates every 2 seconds)
   - **Unrealized P&L** (green if profit, red if loss)
   - Exposure amount
3. **Watch P&L update in real-time** as prices change
4. You can tap **"Close Position"** to exit a position

### Step 6: Monitor Dashboard Updates
1. Go back to **Dashboard** tab
2. Watch the metrics update:
   - **Equity** changes based on your P&L
   - **Total P&L** shows combined profit/loss
   - Colors indicate profit (green) or loss (red)

### Step 7: Test Margin Cut / Account Freeze
To test the automatic account freeze feature:

1. Place several trades that result in losses
2. Keep an eye on the **Equity** value on Dashboard
3. When **Equity ≤ ₹0**, the account will automatically freeze:
   - Status badge changes to **FROZEN** (red)
   - Warning message appears: "⚠️ Margin exhausted. Trading is disabled."
   - **"Place Trade"** button becomes disabled
   - Trade screen shows "Trading Disabled" message
   - Positions can still be viewed but new trades are blocked

**Quick way to test:**
- Place a large quantity trade in the wrong direction
- Or place multiple losing trades
- Watch equity decrease until it hits zero

---

## 🧪 Test Scenarios

### Scenario 1: Basic Trading Flow
1. ✅ Login → Dashboard → Place Trade → View Position → Close Position
2. ✅ Verify P&L updates in real-time
3. ✅ Verify equity calculation

### Scenario 2: Multiple Positions
1. ✅ Place multiple trades on different instruments
2. ✅ View all positions in Positions tab
3. ✅ Verify individual P&L for each position
4. ✅ Close positions one by one

### Scenario 3: Leverage Calculation
1. ✅ Verify Trading Power = Deposit × Leverage (₹1,000 × 20 = ₹20,000)
2. ✅ Place trades up to trading power limit
3. ✅ Try to exceed trading power (should be blocked)

### Scenario 4: Account Freeze
1. ✅ Place losing trades until equity ≤ 0
2. ✅ Verify account status changes to FROZEN
3. ✅ Verify trading is disabled
4. ✅ Verify warning messages appear

### Scenario 5: Real-time Updates
1. ✅ Watch market prices update every 2 seconds
2. ✅ Watch position P&L update automatically
3. ✅ Watch dashboard equity update in real-time

---

## 🐛 Troubleshooting

### App won't start
- Make sure you've run `npm install`
- Check if port 8081 is available
- Try clearing cache: `npx expo start -c`

### Login not working
- Verify credentials: `trader1` / `password123`
- Check console for errors
- Try restarting the app

### Prices not updating
- Prices update every 2 seconds automatically
- Check if you're on the Market tab
- Refresh the app if needed

### Account freeze not triggering
- Make sure you have open positions with losses
- Equity must be ≤ 0 (check Dashboard)
- Wait a moment for the auto-freeze logic to run

### Can't place trades
- Check if account is frozen (see status badge)
- Verify you have enough trading power
- Check quantity is valid (greater than 0)

---

## 📊 Expected Behavior

### Calculations
- **Trading Power** = Deposit × Leverage
- **Equity** = Deposit + Total Unrealized P&L
- **P&L (Buy)** = (Current Price - Entry Price) × Quantity
- **P&L (Sell)** = (Entry Price - Current Price) × Quantity

### Account Freeze
- Triggers when: Equity ≤ ₹0
- Status changes to: FROZEN
- Trading: Disabled
- Positions: Can still view, but can't place new trades

### Price Updates
- Updates every: 2 seconds
- Price change range: -0.25% to +0.25% per update
- Updates affect: Market prices and Position P&L

---

## 🎯 Demo Credentials

| Username | Password | Deposit | Leverage |
|----------|----------|---------|----------|
| trader1  | password123 | ₹1,000 | 20× |
| trader2  | password123 | ₹2,000 | 20× |

---

## 💡 Tips for Testing

1. **Start small** - Place trades with quantity 1 to understand the flow
2. **Watch the numbers** - Keep an eye on Equity and P&L as you trade
3. **Test both sides** - Try both BUY and SELL trades
4. **Monitor real-time** - Leave the app open and watch prices/P&L update
5. **Test edge cases** - Try placing trades at limits, closing positions, etc.

---

## 📝 Notes

- All trades are **internal only** - no real exchange integration
- Prices are **simulated** - they update randomly every 2 seconds
- Data is **stored in memory** - will reset when app restarts
- This is a **prototype** - designed for demonstration purposes

Happy Testing! 🚀

