# Download App Feature

## Overview
The website now includes a "Download App" option in the sidebar menu that allows users to download GlobleXGPT for different platforms.

## Features
- **Mobile Apps**: Android (APK), iOS (App Store)
- **Desktop Apps**: Windows (EXE), macOS (DMG), Linux (AppImage)
- **Web App**: Progressive Web App (PWA) installation guide

## How to Add App Files

### 1. Create Downloads Directory
Create a folder named `downloads` inside the `static` directory:
```
static/
  └── downloads/
      ├── GlobleXGPT.apk          (Android)
      ├── GlobleXGPT-Setup.exe    (Windows)
      ├── GlobleXGPT.dmg          (macOS)
      └── GlobleXGPT.AppImage     (Linux)
```

### 2. Add Your App Files
Place your compiled app files in the `static/downloads/` directory with the following names:
- **Android**: `GlobleXGPT.apk`
- **Windows**: `GlobleXGPT-Setup.exe`
- **macOS**: `GlobleXGPT.dmg`
- **Linux**: `GlobleXGPT.AppImage`

### 3. iOS App Store
For iOS, update the link in `main.js` to point to your App Store listing:
```javascript
if (platform === 'ios') {
    window.location.href = 'https://apps.apple.com/app/your-app-id';
    return;
}
```

### 4. Progressive Web App (PWA)
The PWA installation is already configured through the `manifest.json` file. Users can install it directly from their browser.

## Backend Route
The download route is configured in `app.py`:
```python
@app.route('/download/<platform>')
def download_app(platform):
    # Serves files from static/downloads/ directory
```

## User Interface
- **Location**: Sidebar menu → "Download App"
- **Modal**: Beautiful download modal with platform-specific icons
- **Responsive**: Works on both mobile and desktop
- **Animations**: Smooth hover effects and transitions

## Customization

### Change File Names
Edit the `download_files` dictionary in `app.py`:
```python
download_files = {
    'android': 'YourApp.apk',
    'windows': 'YourApp-Setup.exe',
    # ... etc
}
```

### Add New Platforms
1. Add a new download card in `index.html`
2. Add the platform to `download_files` in `app.py`
3. Place the file in `static/downloads/`

## Security Notes
- Large files should be hosted on a CDN or cloud storage
- Consider using signed URLs for secure downloads
- Implement download analytics if needed

## Testing
1. Click "Download App" in the sidebar
2. Select a platform
3. If the file exists, download will start
4. If not, a helpful message will be shown

## Support
Users can contact support if they need help with downloads or if a platform is not yet available.
