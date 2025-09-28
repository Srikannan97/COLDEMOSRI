# 📱 Network Access Guide - HeartConnect

## 🌐 Access URLs

Your HeartConnect application is now accessible from any device on your local network!

### Access Points:
- **From This Computer:** http://localhost:5173/
- **From Other Devices:** http://192.168.0.51:5173/

---

## 📲 How to Access from Different Devices

### From Mobile Devices (iPhone/iPad/Android):
1. Make sure your device is connected to the **same WiFi network**
2. Open any web browser (Safari, Chrome, etc.)
3. Enter: `http://192.168.0.51:5173`
4. Bookmark it for easy access!

### From Other Computers:
1. Ensure the computer is on the **same network**
2. Open a web browser
3. Navigate to: `http://192.168.0.51:5173`

### From Smart TVs/Tablets:
- Use the built-in browser
- Enter the URL: `http://192.168.0.51:5173`

---

## 🔧 Troubleshooting

### Can't Connect?
1. **Check Firewall:** Make sure your Mac's firewall allows incoming connections
   ```bash
   # Check firewall status
   sudo /usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate
   ```

2. **Verify IP Address:** Your IP might change if you reconnect to WiFi
   ```bash
   # Get current IP
   ifconfig | grep "inet.*broadcast" | awk '{print $2}'
   ```

3. **Check Server is Running:**
   ```bash
   # Verify server status
   lsof -i :5173
   ```

### Allow Firewall Access (if needed):
```bash
# Allow Node.js through firewall
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --add /usr/local/bin/node
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --unblockapp /usr/local/bin/node
```

---

## 🔒 Security Notes

⚠️ **Important:** This makes your development server accessible to anyone on your local network. 

For production deployment, you should:
- Use proper HTTPS certificates
- Implement authentication before the app loads
- Use a reverse proxy (nginx, Apache)
- Deploy to a proper hosting service

---

## 🚀 Quick Commands

```bash
# Start server with network access (already configured)
npm run dev

# Find your local IP address
ifconfig | grep "inet.*broadcast" | awk '{print $2}'

# Check what's running on port 5173
lsof -i :5173

# Kill the server if needed
pkill -f "npm run dev"
```

---

## 📱 Mobile Testing Tips

1. **Responsive Testing:** The app is mobile-responsive
2. **Debug Mode:** You can connect Chrome DevTools for remote debugging
3. **Network Speed:** Test on actual devices for realistic performance

### Enable Remote Debugging (Chrome):
1. On mobile Chrome: Settings → Developer tools → Enable USB debugging
2. Connect via `chrome://inspect` on desktop

---

## ✅ Current Status

- **Server:** Running on port 5173
- **Network Access:** Enabled
- **Local IP:** 192.168.0.51
- **Firewall:** May need configuration

---

*Last Updated: August 28, 2025*